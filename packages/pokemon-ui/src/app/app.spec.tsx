import { MAX_TEAM_SIZE, PokemonDto } from '@interview/pokemon-api-types';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import * as api from './api';
import App from './app';

vi.mock('./api', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./api')>()),
  listPokemon: vi.fn(),
  listProfiles: vi.fn(),
  createProfile: vi.fn(),
  getTeam: vi.fn(),
  replaceTeam: vi.fn(),
}));

const pokemon: PokemonDto[] = [
  { id: 1, name: 'bulbasaur', types: ['grass', 'poison'] },
  { id: 4, name: 'charmander', types: ['fire'] },
  { id: 7, name: 'squirtle', types: ['water'] },
];

const red = { id: 'id-red', name: 'Red' };

const renderApp = async () => {
  render(<App />);
  await screen.findByRole('heading', { name: 'Pokemon Team Builder' });
};

const pickProfile = async (id: string) => {
  fireEvent.change(screen.getByLabelText('Profile'), { target: { value: id } });
  await waitFor(() => expect(api.getTeam).toHaveBeenCalledWith(id));
};

describe('App', () => {
  beforeEach(() => {
    vi.mocked(api.listPokemon).mockResolvedValue(pokemon);
    vi.mocked(api.listProfiles).mockResolvedValue([red]);
    vi.mocked(api.getTeam).mockResolvedValue({ pokemonIds: [] });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  it('renders the profiles and the pokemon grid after loading', async () => {
    await renderApp();

    expect(screen.getByRole('option', { name: 'Red' })).toBeTruthy();
    expect(screen.getByRole('button', { name: new RegExp(`^\\#7 squirtle`) })).toBeTruthy();
  });

  it('shows the load failure instead of the builder', async () => {
    vi.mocked(api.listPokemon).mockRejectedValue(new Error('network down'));

    render(<App />);

    expect((await screen.findByRole('alert')).textContent).toBe('network down');
  });

  it('keeps the grid disabled until a profile is picked', async () => {
    await renderApp();

    expect(
      screen.getByRole('button', { name: new RegExp(`^\\#1 bulbasaur`) })
    ).toHaveProperty('disabled', true);
    expect(
      screen.getByText('Create or pick a profile to build a team.')
    ).toBeTruthy();

    await pickProfile('id-red');

    expect(
      screen.getByRole('button', { name: new RegExp(`^\\#1 bulbasaur`) })
    ).toHaveProperty('disabled', false);
  });

  it('creates a profile and selects it with an empty team', async () => {
    vi.mocked(api.createProfile).mockResolvedValue({
      id: 'id-misty',
      name: 'Misty',
    });
    await renderApp();

    fireEvent.change(screen.getByLabelText('New profile name'), {
      target: { value: 'Misty' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    await waitFor(() =>
      expect(api.createProfile).toHaveBeenCalledWith('Misty')
    );
    await waitFor(() =>
      expect(
        (screen.getByLabelText('Profile') as HTMLSelectElement).value
      ).toBe('id-misty')
    );
    expect(screen.getAllByText(/Slot \d+ empty/)).toHaveLength(MAX_TEAM_SIZE);
  });

  it('surfaces the 409 when the profile name is taken', async () => {
    vi.mocked(api.createProfile).mockRejectedValue(
      new api.ApiError(409, 'profile name already taken')
    );
    await renderApp();

    fireEvent.change(screen.getByLabelText('New profile name'), {
      target: { value: 'Red' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'profile name already taken'
    );
  });

  it('ignores a slow team fetch that lands after switching profiles', async () => {
    const blue = { id: 'id-blue', name: 'Blue' };
    vi.mocked(api.listProfiles).mockResolvedValue([red, blue]);
    let resolveRedTeam!: (team: { pokemonIds: number[] }) => void;
    vi.mocked(api.getTeam).mockImplementation((id) =>
      id === 'id-red'
        ? new Promise((resolve) => {
            resolveRedTeam = resolve;
          })
        : Promise.resolve({ pokemonIds: [7] })
    );
    await renderApp();

    fireEvent.change(screen.getByLabelText('Profile'), {
      target: { value: 'id-red' },
    });
    fireEvent.change(screen.getByLabelText('Profile'), {
      target: { value: 'id-blue' },
    });
    await screen.findByRole('button', {
      name: 'Remove squirtle from slot 1',
    });

    // red's fetch finally lands, and must not paint under blue
    await act(async () => {
      resolveRedTeam({ pokemonIds: [1, 1, 1] });
    });

    expect(
      screen.getByRole('button', { name: 'Remove squirtle from slot 1' })
    ).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Remove bulbasaur/ })
    ).toBeNull();
  });

  it('locks save and the grid until the picked profile’s team lands', async () => {
    const blue = { id: 'id-blue', name: 'Blue' };
    vi.mocked(api.listProfiles).mockResolvedValue([red, blue]);
    let resolveBlueTeam!: (team: { pokemonIds: number[] }) => void;
    vi.mocked(api.getTeam).mockImplementation((id) =>
      id === 'id-red'
        ? Promise.resolve({ pokemonIds: [7] })
        : new Promise((resolve) => {
            resolveBlueTeam = resolve;
          })
    );
    await renderApp();
    await pickProfile('id-red');
    await screen.findByRole('button', { name: 'Remove squirtle from slot 1' });

    fireEvent.change(screen.getByLabelText('Profile'), {
      target: { value: 'id-blue' },
    });

    // red's team is gone from the slots and there is nothing to save yet
    expect(screen.getAllByText(/Slot \d+ empty/)).toHaveLength(MAX_TEAM_SIZE);
    expect(screen.getByRole('button', { name: 'Save team' })).toHaveProperty(
      'disabled',
      true
    );
    expect(
      screen.getByRole('button', { name: new RegExp(`^\\#1 bulbasaur`) })
    ).toHaveProperty('disabled', true);

    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));
    expect(api.replaceTeam).not.toHaveBeenCalled();

    await act(async () => {
      resolveBlueTeam({ pokemonIds: [4] });
    });

    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 1' })
    ).toBeTruthy();
    expect(screen.getByRole('button', { name: 'Save team' })).toHaveProperty(
      'disabled',
      false
    );
  });

  it('loads the saved team in slot order when a profile is picked', async () => {
    vi.mocked(api.getTeam).mockResolvedValue({ pokemonIds: [7, 4] });
    await renderApp();

    await pickProfile('id-red');

    expect(
      await screen.findByRole('button', { name: 'Remove squirtle from slot 1' })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 2' })
    ).toBeTruthy();
  });

  it('caps the team at the max size and re-enables the grid on removal', async () => {
    await renderApp();
    await pickProfile('id-red');

    const bulbasaur = screen.getByRole('button', { name: new RegExp(`^\\#1 bulbasaur`) });
    for (let i = 0; i < MAX_TEAM_SIZE; i++) {
      fireEvent.click(bulbasaur);
    }

    expect(bulbasaur).toHaveProperty('disabled', true);
    expect(
      screen.getAllByRole('button', { name: /Remove bulbasaur/ })
    ).toHaveLength(MAX_TEAM_SIZE);

    fireEvent.click(
      screen.getByRole('button', {
        name: `Remove bulbasaur from slot ${MAX_TEAM_SIZE}`,
      })
    );

    expect(bulbasaur).toHaveProperty('disabled', false);
  });

  it('removes by slot so a duplicate elsewhere survives', async () => {
    await renderApp();
    await pickProfile('id-red');

    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#4 charmander`) }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#7 squirtle`) }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#4 charmander`) }));

    fireEvent.click(
      screen.getByRole('button', { name: 'Remove charmander from slot 1' })
    );

    // squirtle shifts into slot 1, the second charmander into slot 2
    expect(
      screen.getByRole('button', { name: 'Remove squirtle from slot 1' })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 2' })
    ).toBeTruthy();
  });

  it('saves an empty selection, which is how a saved team is cleared', async () => {
    vi.mocked(api.getTeam).mockResolvedValue({ pokemonIds: [7] });
    vi.mocked(api.replaceTeam).mockResolvedValue({ pokemonIds: [] });
    await renderApp();
    await pickProfile('id-red');

    fireEvent.click(
      await screen.findByRole('button', {
        name: 'Remove squirtle from slot 1',
      })
    );
    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));

    await waitFor(() =>
      expect(api.replaceTeam).toHaveBeenCalledWith('id-red', [])
    );
    expect((await screen.findByRole('status')).textContent).toBe('Team saved.');
    expect(screen.getAllByText(/Slot \d+ empty/)).toHaveLength(MAX_TEAM_SIZE);
  });

  it('saves the team in slot order and renders the server response', async () => {
    vi.mocked(api.replaceTeam).mockResolvedValue({ pokemonIds: [4, 4, 7] });
    await renderApp();
    await pickProfile('id-red');

    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#4 charmander`) }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#4 charmander`) }));
    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#7 squirtle`) }));
    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));

    await waitFor(() =>
      expect(api.replaceTeam).toHaveBeenCalledWith('id-red', [4, 4, 7])
    );
    expect((await screen.findByRole('status')).textContent).toBe('Team saved.');
    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 1' })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Remove charmander from slot 2' })
    ).toBeTruthy();
    expect(
      screen.getByRole('button', { name: 'Remove squirtle from slot 3' })
    ).toBeTruthy();
  });

  it('shows the save failure and keeps the selection', async () => {
    vi.mocked(api.replaceTeam).mockRejectedValue(
      new api.ApiError(400, 'team exceeds 6 members')
    );
    await renderApp();
    await pickProfile('id-red');

    fireEvent.click(screen.getByRole('button', { name: new RegExp(`^\\#1 bulbasaur`) }));
    fireEvent.click(screen.getByRole('button', { name: 'Save team' }));

    expect((await screen.findByRole('alert')).textContent).toBe(
      'team exceeds 6 members'
    );
    expect(
      screen.getByRole('button', { name: 'Remove bulbasaur from slot 1' })
    ).toBeTruthy();
  });
});
