import { ProfileDto } from '@interview/pokemon-api-types';
import { FormEvent, useState } from 'react';

interface ProfilePickerProps {
  profiles: ProfileDto[];
  selectedId: string | null;
  onSelect: (id: string) => void;
  // resolves true on success so the form knows to clear the field
  onCreate: (name: string) => Promise<boolean>;
  createError: string | null;
}

export function ProfilePicker({
  profiles,
  selectedId,
  onSelect,
  onCreate,
  createError,
}: ProfilePickerProps) {
  const [name, setName] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      return;
    }
    if (await onCreate(trimmed)) {
      setName('');
    }
  };

  return (
    <section className="profile-picker">
      <label>
        Profile
        <select
          value={selectedId ?? ''}
          onChange={(event) => {
            if (event.target.value) {
              onSelect(event.target.value);
            }
          }}
        >
          <option value="" disabled>
            Pick a profile
          </option>
          {profiles.map((profile) => (
            <option key={profile.id} value={profile.id}>
              {profile.name}
            </option>
          ))}
        </select>
      </label>
      <form onSubmit={handleSubmit}>
        <label>
          New profile name
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        <button type="submit" disabled={!name.trim()}>
          Create profile
        </button>
      </form>
      {createError && <p role="alert">{createError}</p>}
    </section>
  );
}
