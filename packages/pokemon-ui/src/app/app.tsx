import { MAX_TEAM_SIZE, PokemonDto, ProfileDto } from '@interview/pokemon-api-types';
import { useEffect, useMemo, useRef, useState } from 'react';

import * as api from './api';
import { PokemonGrid } from './pokemon-grid';
import { ProfilePicker } from './profile-picker';
import { TeamSlots } from './team-slots';
import { Theme, useTheme } from './use-theme';
import './app.css';

const errorMessage = (error: unknown) =>
  error instanceof Error ? error.message : 'Request failed';

export function App() {
  const [pokemon, setPokemon] = useState<PokemonDto[]>([]);
  const [profiles, setProfiles] = useState<ProfileDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [profileId, setProfileId] = useState<string | null>(null);
  const [createError, setCreateError] = useState<string | null>(null);

  const [team, setTeam] = useState<number[]>([]);
  const [teamLoading, setTeamLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);

  const [theme, chooseTheme] = useTheme();

  useEffect(() => {
    let cancelled = false;
    Promise.all([api.listPokemon(), api.listProfiles()])
      .then(([pokemonList, profileList]) => {
        if (cancelled) {
          return;
        }
        setPokemon(pokemonList);
        setProfiles(profileList);
        setLoading(false);
      })
      .catch((error) => {
        if (cancelled) {
          return;
        }
        setLoadError(errorMessage(error));
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const pokemonById = useMemo(
    () => new Map(pokemon.map((entry) => [entry.id, entry])),
    [pokemon]
  );

  // one generation for every team read and write: a select, create, or save
  // invalidates any older in-flight response, so a stale response never paints
  // under the profile that replaced it. It guards responses and not the forming
  // of a request, which is what teamLoading is for: profileId advances the
  // moment a profile is picked, so until its team lands there is no team to
  // save and the Save button stays disabled
  const teamRequestRef = useRef(0);

  const handleSelectProfile = async (id: string) => {
    const requestId = ++teamRequestRef.current;
    setProfileId(id);
    setTeam([]);
    setTeamLoading(true);
    setSaved(false);
    setTeamError(null);
    try {
      const savedTeam = await api.getTeam(id);
      if (teamRequestRef.current !== requestId) {
        return;
      }
      setTeam(savedTeam.pokemonIds);
    } catch (error) {
      if (teamRequestRef.current !== requestId) {
        return;
      }
      setTeamError(errorMessage(error));
    } finally {
      if (teamRequestRef.current === requestId) {
        setTeamLoading(false);
      }
    }
  };

  const handleCreateProfile = async (name: string) => {
    setCreateError(null);
    try {
      const profile = await api.createProfile(name);
      teamRequestRef.current++;
      setProfiles((previous) => [...previous, profile]);
      setProfileId(profile.id);
      setTeam([]);
      // the bump above orphans a pending select's finally, so clear its flag here
      setTeamLoading(false);
      setSaved(false);
      setTeamError(null);
      return true;
    } catch (error) {
      setCreateError(errorMessage(error));
      return false;
    }
  };

  const teamFull = team.length >= MAX_TEAM_SIZE;

  const handlePick = (id: number) => {
    if (teamFull) {
      return;
    }
    setTeam((previous) => [...previous, id]);
    setSaved(false);
  };

  const handleRemove = (slotIndex: number) => {
    setTeam((previous) => previous.filter((_, index) => index !== slotIndex));
    setSaved(false);
  };

  const handleSubmit = async () => {
    if (!profileId) {
      return;
    }
    const requestId = ++teamRequestRef.current;
    setSaving(true);
    setTeamError(null);
    try {
      const savedTeam = await api.replaceTeam(profileId, team);
      if (teamRequestRef.current !== requestId) {
        return;
      }
      setTeam(savedTeam.pokemonIds);
      setSaved(true);
    } catch (error) {
      if (teamRequestRef.current !== requestId) {
        return;
      }
      setTeamError(errorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <main className="app">Loading…</main>;
  }
  if (loadError) {
    return (
      <main className="app">
        <p role="alert">{loadError}</p>
      </main>
    );
  }

  return (
    <main className="app">
      <header className="app-header">
        <h1>Pokemon Team Builder</h1>
        <div className="theme-toggle" role="group" aria-label="Theme">
          {(['system', 'light', 'dark'] as Theme[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={option === theme}
              onClick={() => chooseTheme(option)}
            >
              {option}
            </button>
          ))}
        </div>
      </header>
      <ProfilePicker
        profiles={profiles}
        selectedId={profileId}
        onSelect={handleSelectProfile}
        onCreate={handleCreateProfile}
        createError={createError}
      />
      <section>
        <h2>Team</h2>
        {profileId ? (
          <>
            <TeamSlots
              team={team}
              pokemonById={pokemonById}
              onRemove={handleRemove}
            />
            <button
              type="button"
              onClick={handleSubmit}
              disabled={saving || teamLoading}
            >
              Save team
            </button>
            {saved && <p role="status">Team saved.</p>}
            {teamError && <p role="alert">{teamError}</p>}
          </>
        ) : (
          <p>Create or pick a profile to build a team.</p>
        )}
      </section>
      <section>
        <h2>Pokemon</h2>
        <PokemonGrid
          pokemon={pokemon}
          disabled={!profileId || teamFull || teamLoading}
          onPick={handlePick}
        />
      </section>
    </main>
  );
}

export default App;
