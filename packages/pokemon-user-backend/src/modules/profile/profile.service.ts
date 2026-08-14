import { EntityManager, UniqueConstraintViolationException } from '@mikro-orm/core';
import { ConflictException, Inject, Injectable } from '@nestjs/common';

import { Profile } from '../database/entities/profile.entity';

@Injectable()
export class ProfileService {
  constructor(@Inject(EntityManager) private readonly em: EntityManager) {}

  findAll(): Promise<Profile[]> {
    return this.em.find(Profile, {}, { orderBy: { name: 'asc' } });
  }

  // the unique constraint settles the name race, no check-then-insert
  async create(name: string): Promise<Profile> {
    const profile = this.em.create(Profile, { name });
    try {
      await this.em.flush();
    } catch (error) {
      if (error instanceof UniqueConstraintViolationException) {
        throw new ConflictException(`profile name '${name}' is already taken`);
      }
      throw error;
    }
    return profile;
  }
}
