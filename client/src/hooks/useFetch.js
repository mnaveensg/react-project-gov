import { useCallback, useEffect, useState } from 'react';

// Loads data when the component mounts and gives back { data, isLoading, error, reload }.
// `fetcher` receives an AbortSignal and must be a stable function (define it outside the component).
export default function useFetch(fetcher) {
  const [state, setState] = useState({ data: null, isLoading: true, error: '' });
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((previous) => ({ ...previous, isLoading: true, error: '' }));

    fetcher(controller.signal)
      .then((data) => setState({ data, isLoading: false, error: '' }))
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ data: null, isLoading: false, error: error.message });
      });

    // if the user leaves the page mid-request we cancel it
    return () => controller.abort();
  }, [fetcher, reloadCount]);

  const reload = useCallback(() => setReloadCount((count) => count + 1), []);

  return { ...state, reload };
}
