import axios, { AxiosResponse } from 'axios';
import { randomUUID } from 'node:crypto';
import { ProfileDto } from '@interview/pokemon-api-types';

// Profile factory with random UUIDs since timestamps would fail in parallel testing
export async function createProfile(
  name: string = randomUUID()
): Promise<ProfileDto> {
  const res: AxiosResponse<ProfileDto> = await axios.post('/api/profiles', {
    name,
  });

  return res.data;
}
