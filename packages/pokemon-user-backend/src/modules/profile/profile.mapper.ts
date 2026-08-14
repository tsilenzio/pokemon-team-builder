import { ProfileDto } from '@interview/pokemon-api-types';

import { Profile } from '../database/entities/profile.entity';

export function toProfileDto(profile: Profile): ProfileDto {
  return { id: profile.id, name: profile.name };
}
