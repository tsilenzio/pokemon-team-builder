import { EntityManager, UniqueConstraintViolationException } from '@mikro-orm/core';
import { ConflictException } from '@nestjs/common';
import { describe, expect, it, vi } from 'vitest';

import { Profile } from '../database/entities/profile.entity';
import { toProfileDto } from './profile.mapper';
import { ProfileService } from './profile.service';

describe('ProfileService', () => {
  it('lists profiles ordered by name', async () => {
    const em = { find: vi.fn().mockResolvedValue([]) };
    const service = new ProfileService(em as unknown as EntityManager);

    await service.findAll();
    expect(em.find).toHaveBeenCalledWith(
      Profile,
      {},
      { orderBy: { name: 'asc' } }
    );
  });

  it('creates a profile and returns it', async () => {
    const created = { id: 'uuid-1', name: 'ash' };
    const em = {
      create: vi.fn().mockReturnValue(created),
      flush: vi.fn().mockResolvedValue(undefined),
    };
    const service = new ProfileService(em as unknown as EntityManager);

    await expect(service.create('ash')).resolves.toBe(created);
    expect(em.create).toHaveBeenCalledWith(Profile, { name: 'ash' });
  });

  it('maps the unique violation to a 409', async () => {
    const em = {
      create: vi.fn().mockReturnValue({}),
      flush: vi
        .fn()
        .mockRejectedValue(
          new UniqueConstraintViolationException(new Error('duplicate'))
        ),
    };
    const service = new ProfileService(em as unknown as EntityManager);

    await expect(service.create('ash')).rejects.toBeInstanceOf(
      ConflictException
    );
  });

  it('rethrows non-constraint errors untouched', async () => {
    const boom = new Error('connection lost');
    const em = {
      create: vi.fn().mockReturnValue({}),
      flush: vi.fn().mockRejectedValue(boom),
    };
    const service = new ProfileService(em as unknown as EntityManager);

    await expect(service.create('ash')).rejects.toBe(boom);
  });
});

describe('toProfileDto', () => {
  it('maps only id and name', () => {
    const entity = { id: 'uuid-1', name: 'ash', secret: 'no' } as unknown as Profile;
    expect(toProfileDto(entity)).toEqual({ id: 'uuid-1', name: 'ash' });
  });
});
