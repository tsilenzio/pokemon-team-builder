import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import { ProfilePicker } from './profile-picker';

const profiles = [
  { id: 'id-red', name: 'Red' },
  { id: 'id-blue', name: 'Blue' },
];

describe('ProfilePicker', () => {
  it('lists the profiles and reports a selection', () => {
    const onSelect = vi.fn();
    render(
      <ProfilePicker
        profiles={profiles}
        selectedId={null}
        onSelect={onSelect}
        onCreate={vi.fn()}
        createError={null}
      />
    );

    fireEvent.change(screen.getByLabelText('Profile'), {
      target: { value: 'id-blue' },
    });

    expect(onSelect).toHaveBeenCalledWith('id-blue');
  });

  it('disables create until a non-blank name is typed', () => {
    render(
      <ProfilePicker
        profiles={[]}
        selectedId={null}
        onSelect={vi.fn()}
        onCreate={vi.fn()}
        createError={null}
      />
    );

    const button = screen.getByRole('button', { name: 'Create profile' });
    expect(button).toHaveProperty('disabled', true);

    fireEvent.change(screen.getByLabelText('New profile name'), {
      target: { value: '   ' },
    });
    expect(button).toHaveProperty('disabled', true);

    fireEvent.change(screen.getByLabelText('New profile name'), {
      target: { value: 'Misty' },
    });
    expect(button).toHaveProperty('disabled', false);
  });

  it('submits the trimmed name and clears the field on success', async () => {
    const onCreate = vi.fn().mockResolvedValue(true);
    render(
      <ProfilePicker
        profiles={[]}
        selectedId={null}
        onSelect={vi.fn()}
        onCreate={onCreate}
        createError={null}
      />
    );

    const input = screen.getByLabelText('New profile name');
    fireEvent.change(input, { target: { value: '  Misty  ' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    expect(onCreate).toHaveBeenCalledWith('Misty');
    await waitFor(() => expect(input).toHaveProperty('value', ''));
  });

  it('keeps the field and shows the error when creation fails', async () => {
    const onCreate = vi.fn().mockResolvedValue(false);
    const { rerender } = render(
      <ProfilePicker
        profiles={[]}
        selectedId={null}
        onSelect={vi.fn()}
        onCreate={onCreate}
        createError={null}
      />
    );

    const input = screen.getByLabelText('New profile name');
    fireEvent.change(input, { target: { value: 'Red' } });
    fireEvent.click(screen.getByRole('button', { name: 'Create profile' }));

    await waitFor(() => expect(onCreate).toHaveBeenCalled());
    rerender(
      <ProfilePicker
        profiles={[]}
        selectedId={null}
        onSelect={vi.fn()}
        onCreate={onCreate}
        createError="profile name already taken"
      />
    );

    expect(input).toHaveProperty('value', 'Red');
    expect(screen.getByRole('alert').textContent).toBe(
      'profile name already taken'
    );
  });
});
