import { ApiError, createProfile, listPokemon, replaceTeam } from './api';

const jsonResponse = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

describe('api', () => {
  const fetchMock = vi.fn();

  beforeEach(() => {
    fetchMock.mockReset();
    vi.stubGlobal('fetch', fetchMock);
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('returns the parsed body on success', async () => {
    fetchMock.mockResolvedValue(jsonResponse([{ id: 1, name: 'bulbasaur' }]));

    const pokemon = await listPokemon();

    expect(fetchMock).toHaveBeenCalledWith('/api/pokemon', undefined);
    expect(pokemon).toEqual([{ id: 1, name: 'bulbasaur' }]);
  });

  it('sends the replace request as a PUT with the ids in order', async () => {
    fetchMock.mockResolvedValue(jsonResponse({ pokemonIds: [4, 4, 7] }));

    const team = await replaceTeam('profile-1', [4, 4, 7]);

    expect(fetchMock).toHaveBeenCalledWith('/api/profiles/profile-1/team', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pokemonIds: [4, 4, 7] }),
    });
    expect(team).toEqual({ pokemonIds: [4, 4, 7] });
  });

  it('throws an ApiError carrying the body message on a non-2xx', async () => {
    // a Response body reads once, so each call gets a fresh one
    fetchMock.mockImplementation(() =>
      Promise.resolve(
        jsonResponse(
          { statusCode: 409, message: 'profile name already taken' },
          409
        )
      )
    );

    await expect(createProfile('Red')).rejects.toBeInstanceOf(ApiError);
    await expect(createProfile('Red')).rejects.toMatchObject({
      status: 409,
      message: 'profile name already taken',
    });
  });

  it('falls back to the status text when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue(
      new Response('bad gateway', { status: 502, statusText: 'Bad Gateway' })
    );

    await expect(listPokemon()).rejects.toMatchObject({
      status: 502,
      message: 'Bad Gateway',
    });
  });
});
