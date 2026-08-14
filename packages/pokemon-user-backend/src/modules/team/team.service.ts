import {
  CheckConstraintViolationException,
  EntityManager,
  ForeignKeyConstraintViolationException,
  LockMode,
  UniqueConstraintViolationException,
} from '@mikro-orm/core';
import { MAX_TEAM_SIZE } from '@interview/pokemon-api-types';
import {
  BadRequestException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common';

import { Pokemon } from '../database/entities/pokemon.entity';
import { Profile } from '../database/entities/profile.entity';
import { TeamMember } from '../database/entities/team-member.entity';

@Injectable()
export class TeamService {
  constructor(@Inject(EntityManager) private readonly em: EntityManager) {}

  async getTeam(profileId: string): Promise<TeamMember[]> {
    const profile = await this.em.findOne(Profile, { id: profileId });
    if (!profile) {
      throw new NotFoundException(`profile ${profileId} not found`);
    }
    return this.em.find(
      TeamMember,
      { profile },
      { orderBy: { slot: 'asc' } }
    );
  }

  // Full replace is the only write path: slot comes from array position, and the
  // profile row is locked so concurrent submits serialize and the later writer
  // wins whole (decision record 0001, review verdicts).
  async replaceTeam(
    profileId: string,
    pokemonIds: number[]
  ): Promise<TeamMember[]> {
    try {
      return await this.em.transactional(async (em) => {
        const profile = await em.findOne(
          Profile,
          { id: profileId },
          { lockMode: LockMode.PESSIMISTIC_WRITE }
        );
        if (!profile) {
          throw new NotFoundException(`profile ${profileId} not found`);
        }
        await em.nativeDelete(TeamMember, { profile });
        return pokemonIds.map((pokemonId, index) =>
          em.create(TeamMember, {
            profile,
            slot: index + 1,
            pokemon: em.getReference(Pokemon, pokemonId),
          })
        );
      });
    } catch (error) {
      if (error instanceof ForeignKeyConstraintViolationException) {
        throw new BadRequestException('unknown pokemon id in team');
      }
      // both ways the database can reject an oversized team: the slot CHECK
      // and the (profile_id, slot) key
      if (
        error instanceof CheckConstraintViolationException ||
        error instanceof UniqueConstraintViolationException
      ) {
        throw new BadRequestException(
          `a team holds at most ${MAX_TEAM_SIZE} pokemon`
        );
      }
      throw error;
    }
  }
}
