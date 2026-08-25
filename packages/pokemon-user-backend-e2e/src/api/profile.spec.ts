import axios, { AxiosResponse } from 'axios';
import { randomUUID } from 'node:crypto';
import { ProfileDto } from '@interview/pokemon-api-types';

import { expectExactKeys } from '../support/assertions';
import { createProfile } from '../support/fixtures';

// A new DTO field stops compiling here rather than escaping the assertion
const PROFILE_KEYS: Record<keyof ProfileDto, true> = {
  id: true,
  name: true
};

describe('GET /api/profiles', () => {
  it('contains a profile that was just created', async () => {
    const created = await createProfile();

    const res: AxiosResponse<ProfileDto[]> = await axios.get('/api/profiles');

    expect(res.status).toBe(200);
    expect(res.data.map((profile) => profile.id)).toContain(created.id);
  });

  it('returns exactly the ProfileDto keys, nothing missing or extra', async () => {
    await createProfile();

    const res: AxiosResponse<ProfileDto[]> = await axios.get('/api/profiles');

    expect(res.status).toBe(200);
    expectExactKeys(res.data, PROFILE_KEYS);
  });
});

describe('POST /api/profiles', () => {
  it('creates a profile and returns it', async () => {
    const name = randomUUID();

    const res: AxiosResponse<ProfileDto> = await axios.post('/api/profiles', {
      name,
    });

    expect(res.status).toBe(201);
    expect(res.data).toEqual({ id: expect.any(String), name });
  });

  it('trims the name before storing it', async () => {
    const name = randomUUID();

    const res: AxiosResponse<ProfileDto> = await axios.post('/api/profiles', {
      name: `  ${name}  `,
    });

    expect(res.status).toBe(201);
    expect(res.data.name).toBe(name);
  });

  it('rejects a blank name', async () => {
    const res = await axios.post(
      '/api/profiles',
      { name: '   ' },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });

  it('rejects a property the DTO does not declare (tests forbidNonWhitelisted)', async () => {
    const res = await axios.post(
      '/api/profiles',
      { name: randomUUID(), rogue: true },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });

  it('returns 409 for a duplicate name', async () => {
    const created = await createProfile();
    const duplicate = await axios.post(
      '/api/profiles',
      { name: created.name },
      { validateStatus: () => true }
    );

    expect(duplicate.status).toBe(409);
  });
});
