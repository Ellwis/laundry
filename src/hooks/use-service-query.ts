'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

interface QueryState<T> {
  data: T | null;
  error: string | null;
  isLoading: boolean;
}

export function useServiceQuery<T>(fetcher: () => Promise<T>, dependencies: readonly unknown[] = []) {
  const [state, setState] = useState<QueryState<T>>({
    data: null,
    error: null,
    isLoading: true,
  });
  const fetcherRef = useRef(fetcher);
  const dependencyKey = JSON.stringify(dependencies);

  useEffect(() => {
    fetcherRef.current = fetcher;
  }, [fetcher]);

  const refetch = useCallback(async () => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const data = await fetcherRef.current();
      setState({ data, error: null, isLoading: false });
    } catch (error) {
      setState({
        data: null,
        error: error instanceof Error ? error.message : 'خطایی رخ داد.',
        isLoading: false,
      });
    }
  }, []);

  useEffect(() => {
    let active = true;
    Promise.resolve()
      .then(() => fetcherRef.current())
      .then((data) => {
        if (active) setState({ data, error: null, isLoading: false });
      })
      .catch((error: unknown) => {
        if (active) {
          setState({
            data: null,
            error: error instanceof Error ? error.message : 'خطایی رخ داد.',
            isLoading: false,
          });
        }
      });

    return () => {
      active = false;
    };
  }, [dependencyKey]);

  return { ...state, refetch };
}
