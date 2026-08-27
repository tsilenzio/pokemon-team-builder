import { act, renderHook } from '@testing-library/react';

import { THEME_KEY, useTheme } from './use-theme';

const stamp = () => document.documentElement.getAttribute('data-theme');

describe('useTheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to the operating system, storing nothing', () => {
    const { result } = renderHook(() => useTheme());
    expect(result.current[0]).toBe('system');
    expect(stamp()).toBeNull();
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('stamps the root and persists an explicit choice', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current[1]('dark'));
    expect(stamp()).toBe('dark');
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
  });

  it('clears the stamp and the key on going back to system', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current[1]('light'));
    act(() => result.current[1]('system'));
    expect(stamp()).toBeNull();
    expect(localStorage.getItem(THEME_KEY)).toBeNull();
  });

  it('picks up a stored choice already present at mount', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    const { result } = renderHook(() => useTheme());
    expect(result.current[0]).toBe('dark');
    expect(stamp()).toBe('dark');
  });

  it('follows a change made in another tab', () => {
    const { result } = renderHook(() => useTheme());
    act(() => {
      localStorage.setItem(THEME_KEY, 'dark');
      window.dispatchEvent(new StorageEvent('storage', { key: THEME_KEY }));
    });
    expect(result.current[0]).toBe('dark');
    expect(stamp()).toBe('dark');
  });

  it('follows another tab clearing storage entirely', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    const { result } = renderHook(() => useTheme());
    act(() => {
      localStorage.clear();
      window.dispatchEvent(new StorageEvent('storage', { key: null }));
    });
    expect(result.current[0]).toBe('system');
    expect(stamp()).toBeNull();
  });

  it('ignores another tab writing an unrelated key', () => {
    const { result } = renderHook(() => useTheme());
    act(() => result.current[1]('dark'));
    act(() => {
      window.dispatchEvent(new StorageEvent('storage', { key: 'something-else' }));
    });
    expect(result.current[0]).toBe('dark');
  });

  it('still applies for this tab when storage refuses the write', () => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = () => {
      throw new Error('blocked');
    };
    try {
      const { result } = renderHook(() => useTheme());
      act(() => result.current[1]('dark'));
      expect(result.current[0]).toBe('dark');
      expect(stamp()).toBe('dark');
    } finally {
      Storage.prototype.setItem = setItem;
    }
  });
});
