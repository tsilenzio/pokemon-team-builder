import {
  CheckConstraintViolationException,
  EntityManager,
  ForeignKeyConstraintViolationException,
  LockMode,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { Profile } from '../database/entities/profile.entity';
import { TeamMember } from '../database/entities/team-member.entity';
import { toTeamDto } from './team.mapper';
import { TeamService } from './team.service';

const PROFILE = { id: 'uuid-1', name: 'ash' };

function mockEm(overrides: Record<string, unknown> = {}) {
  const em = {
    findOne: vi.fn().mockResolvedValue(PROFILE),
    find: vi.fn().mockResolvedValue([]),
    nativeDelete: vi.fn().mockResolvedValue(0),
    create: vi.fn((_entity: unknown, data: unknown) => data),
    getReference: vi.fn((_entity: unknown, id: number) => ({ id })),
    transactional: undefined as unknown,
    ...overrides,
  };
  em.transactional = vi.fn(async (cb: (em: unknown) => unknown) => cb(em));
  return em;
}

describe('TeamService.getTeam', () => {
  it('404s when the profile does not exist', async () => {
    const em = mockEm({ findOne: vi.fn().mockResolvedValue(null) });
    const service = new TeamService(em as unknown as EntityManager);

    await expect(service.getTeam('uuid-1')).rejects.toBeInstanceOf(
      NotFoundException
    );
  });

  it('reads the team back in slot order', async () => {
    const em = mockEm();
    const service = new TeamService(em as unknown as EntityManager);

    await service.getTeam('uuid-1');
    expect(em.find).toHaveBeenCalledWith(
      TeamMember,
      { profile: PROFILE },
      { orderBy: { slot: 'asc' } }
    );
  });
});

describe('TeamService.replaceTeam', () => {
  it('locks the profile row before touching the team', async () => {
    const em = mockEm();
    const service = new TeamService(em as unknown as EntityManager);

    await service.replaceTeam('uuid-1', [25]);
    expect(em.findOne).toHaveBeenCalledWith(
      Profile,
      { id: 'uuid-1' },
      { lockMode: LockMode.PESSIMISTIC_WRITE }
    );
    expect(em.nativeDelete).toHaveBeenCalledWith(TeamMember, {
      profile: PROFILE,
    });
  });

  it('assigns slots from array position, duplicates included', async () => {
    const em = mockEm();
    const service = new TeamService(em as unknown as EntityManager);

    const members = await service.replaceTeam('uuid-1', [25, 6, 25]);
    expect(members.map((m) => [m.slot, m.pokemon.id])).toEqual([
      [1, 25],
      [2, 6],
      [3, 25],
    ]);
  });

  it('404s when the profile does not exist', async () => {
    const em = mockEm({ findOne: vi.fn().mockResolvedValue(null) });
    const service = new TeamService(em as unknown as EntityManager);

    await expect(service.replaceTeam('uuid-1', [25])).rejects.toBeInstanceOf(
      NotFoundException
    );
  });

  it('maps an unknown pokemon id to a 400', async () => {
    const em = mockEm();
    em.transactional = vi
      .fn()
      .mockRejectedValue(
        new ForeignKeyConstraintViolationException(new Error('fk'))
      );
    const service = new TeamService(em as unknown as EntityManager);

    await expect(service.replaceTeam('uuid-1', [9999])).rejects.toBeInstanceOf(
      BadRequestException
    );
  });

  it('maps both oversized-team complaints to the same 400', async () => {
    for (const violation of [
      new CheckConstraintViolationException(new Error('check')),
      new UniqueConstraintViolationException(new Error('pkey')),
    ]) {
      const em = mockEm();
      em.transactional = vi.fn().mockRejectedValue(violation);
      const service = new TeamService(em as unknown as EntityManager);

      await expect(
        service.replaceTeam('uuid-1', [1, 2, 3, 4, 5, 6])
      ).rejects.toBeInstanceOf(BadRequestException);
    }
  });

  it('rethrows non-constraint errors untouched', async () => {
    const boom = new Error('connection lost');
    const em = mockEm();
    em.transactional = vi.fn().mockRejectedValue(boom);
    const service = new TeamService(em as unknown as EntityManager);

    await expect(service.replaceTeam('uuid-1', [25])).rejects.toBe(boom);
  });
});

describe('toTeamDto', () => {
  it('round-trips member order as the array order', () => {
    const members = [
      { slot: 1, pokemon: { id: 25 } },
      { slot: 2, pokemon: { id: 6 } },
      { slot: 3, pokemon: { id: 25 } },
    ] as unknown as TeamMember[];
    expect(toTeamDto(members)).toEqual({ pokemonIds: [25, 6, 25] });
  });
});
