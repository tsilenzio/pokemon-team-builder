import axios, { AxiosResponse } from 'axios';
import { randomUUID } from 'node:crypto';
import {
  MAX_TEAM_SIZE,
  PokemonDto,
  TeamDto,
} from '@interview/pokemon-api-types';

import { createProfile } from '../support/fixtures';

const teamUrl = (profileId: string) => `/api/profiles/${profileId}/team`;

let profileId: string;
let ids: number[];

beforeAll(async () => {
  const res: AxiosResponse<PokemonDto[]> = await axios.get('/api/pokemon');
  ids = res.data.slice(0, MAX_TEAM_SIZE).map((pokemon) => pokemon.id);

  expect(ids).toHaveLength(MAX_TEAM_SIZE);
});

beforeEach(async () => {
  profileId = (await createProfile()).id;
});

describe('GET /api/profiles/:profileId/team', () => {
  it('returns an empty team for a freshly created profile', async () => {
    const res: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(res.status).toBe(200);
    expect(res.data).toEqual({ pokemonIds: [] });
  });

  it('returns 404 for a profile that does not exist', async () => {
    const res = await axios.get(teamUrl(randomUUID()), {
      validateStatus: () => true,
    });

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed profileId (tests ParseUUIDPipe)', async () => {
    const res = await axios.get(teamUrl('not-a-uuid'), {
      validateStatus: () => true,
    });

    expect(res.status).toBe(400);
  });
});

describe('PUT /api/profiles/:profileId/team', () => {
  it('preserves the order it was sent', async () => {
    // Reversed so a hidden sort would come back ascending and fail this
    const submitted = [...ids].reverse();

    const put: AxiosResponse<TeamDto> = await axios.put(teamUrl(profileId), {
      pokemonIds: submitted,
    });

    expect(put.status).toBe(200);
    expect(put.data).toEqual({ pokemonIds: submitted });

    const get: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(get.status).toBe(200);
    expect(get.data).toEqual({ pokemonIds: submitted });
  });

  it('allows the same pokemon in every slot', async () => {
    const submitted = Array<number>(MAX_TEAM_SIZE).fill(ids[0]);

    const put: AxiosResponse<TeamDto> = await axios.put(teamUrl(profileId), {
      pokemonIds: submitted,
    });

    expect(put.status).toBe(200);
    expect(put.data).toEqual({ pokemonIds: submitted });

    const get: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(get.status).toBe(200);
    expect(get.data).toEqual({ pokemonIds: submitted });
  });

  it('preserves the order while duplicates are present', async () => {
    // Reversed with a repeat, so grouping the duplicates together would fail
    const submitted = [...ids].reverse();
    submitted[submitted.length - 1] = submitted[0];

    const put: AxiosResponse<TeamDto> = await axios.put(teamUrl(profileId), {
      pokemonIds: submitted,
    });

    expect(put.status).toBe(200);
    expect(put.data).toEqual({ pokemonIds: submitted });

    const get: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(get.status).toBe(200);
    expect(get.data).toEqual({ pokemonIds: submitted });
  });

  it('replaces the whole team rather than merging into it', async () => {
    await axios.put(teamUrl(profileId), { pokemonIds: ids });

    const pair = ids.slice(0, 2);
    const put: AxiosResponse<TeamDto> = await axios.put(teamUrl(profileId), {
      pokemonIds: pair,
    });

    expect(put.status).toBe(200);
    expect(put.data).toEqual({ pokemonIds: pair });

    const get: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(get.data).toEqual({ pokemonIds: pair });
  });

  it('clears the team when given an empty array', async () => {
    await axios.put(teamUrl(profileId), { pokemonIds: ids });

    const put: AxiosResponse<TeamDto> = await axios.put(teamUrl(profileId), {
      pokemonIds: [],
    });

    expect(put.status).toBe(200);
    expect(put.data).toEqual({ pokemonIds: [] });

    const get: AxiosResponse<TeamDto> = await axios.get(teamUrl(profileId));

    expect(get.data).toEqual({ pokemonIds: [] });
  });

  it('rejects a team larger than the cap', async () => {
    const oversized = [...ids, ids[0]];

    expect(oversized).toHaveLength(MAX_TEAM_SIZE + 1);

    const res = await axios.put(
      teamUrl(profileId),
      { pokemonIds: oversized },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });

  it('rejects an unknown pokemon id', async () => {
    const unknown = Math.max(...ids) + 1_000_000;

    const res = await axios.put(
      teamUrl(profileId),
      { pokemonIds: [unknown] },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });

  it('rejects a property the DTO does not declare (tests forbidNonWhitelisted)', async () => {
    const res = await axios.put(
      teamUrl(profileId),
      { pokemonIds: ids.slice(0, 1), rogue: true },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });

  it('returns 404 for a profile that does not exist', async () => {
    const res = await axios.put(
      teamUrl(randomUUID()),
      { pokemonIds: ids.slice(0, 1) },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(404);
  });

  it('returns 400 for a malformed profileId (tests ParseUUIDPipe)', async () => {
    const res = await axios.put(
      teamUrl('not-a-uuid'),
      { pokemonIds: ids.slice(0, 1) },
      { validateStatus: () => true }
    );

    expect(res.status).toBe(400);
  });
});
