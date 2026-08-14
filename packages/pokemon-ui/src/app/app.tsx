import { MAX_TEAM_SIZE, PokemonDto, ProfileDto } from '@interview/pokemon-api-types';
import { useEffect, useMemo, useRef, useState } from 'react';

import * as api from './api';
import { PokemonGrid } from './pokemon-grid';
import { ProfilePicker } from './profile-picker';
import { TeamSlots } from './team-slots';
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
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [teamError, setTeamError] = useState<string | null>(null);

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
  // invalidates any older in-flight response, so a slow fetch can never paint
  // or save one profile's team under another
  const teamRequestRef = useRef(0);

  const handleSelectProfile = async (id: string) => {
    const requestId = ++teamRequestRef.current;
    setProfileId(id);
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
      setTeam([]);
      setTeamError(errorMessage(error));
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
    if (!profileId || team.length === 0) {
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
      <h1>Pokemon Team Builder</h1>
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
              disabled={team.length === 0 || saving}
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
          disabled={!profileId || teamFull}
          onPick={handlePick}
        />
      </section>
    </main>
  );
}

export default App;
