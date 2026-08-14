import {
  CreateProfileRequest,
  PokemonDto,
  ProfileDto,
  ReplaceTeamRequest,
  TeamDto,
} from '@interview/pokemon-api-types';

export class ApiError extends Error {
  constructor(
    readonly status: number,
    message: string
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    let message = response.statusText;
    try {
      const body = await response.json();
      if (typeof body.message === 'string') {
        message = body.message;
      } else if (Array.isArray(body.message)) {
        message = body.message.join(', ');
      }
    } catch {
      // non-JSON error body, the status text stands
    }
    throw new ApiError(response.status, message);
  }
  return (await response.json()) as T;
}

const jsonInit = (method: string, body: unknown): RequestInit => ({
  method,
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(body),
});

export const listPokemon = () => request<PokemonDto[]>('/api/pokemon');

export const listProfiles = () => request<ProfileDto[]>('/api/profiles');

export const createProfile = (name: string) =>
  request<ProfileDto>(
    '/api/profiles',
    jsonInit('POST', { name } satisfies CreateProfileRequest)
  );

export const getTeam = (profileId: string) =>
  request<TeamDto>(`/api/profiles/${profileId}/team`);

export const replaceTeam = (profileId: string, pokemonIds: number[]) =>
  request<TeamDto>(
    `/api/profiles/${profileId}/team`,
    jsonInit('PUT', { pokemonIds } satisfies ReplaceTeamRequest)
  );
