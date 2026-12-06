import { useEffect, useState } from 'react';

type Subscribe<T> = (onChange: (value: T) => void, onError: (error: Error) => void) => () => void;

/**
 * Keeps `value` in sync with a live Firestore subscription from services/.
 * `subscribe` should be null until its inputs (e.g. the signed-in uid) are ready.
 * Re-subscribes when `key` changes and always returns the unsubscribe to React.
 */
export function useSubscription<T>(key: string | null, subscribe: Subscribe<T> | null, initial: T) {
  const [state, setState] = useState<{ key: string | null; value: T; loaded: boolean; error: Error | null }>(
    { key: null, value: initial, loaded: false, error: null });

  useEffect(() => {
    if (!subscribe || key === null) return;
    return subscribe(
      value => setState({ key, value, loaded: true, error: null }),
      error => setState(current => ({ ...current, key, error })),
    );
    // `subscribe` is recreated every render; `key` captures everything it depends on.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const current = state.key === key;
  return { value: current ? state.value : initial, loaded: current && state.loaded, error: current ? state.error : null };
}
