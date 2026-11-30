'use client';

import { useEffect, useEffectEvent, useState } from 'react';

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

  const runQuery = useEffectEvent(async () => {
    setState((current) => ({ ...current, isLoading: true, error: null }));
    try {
      const data = await fetcher();
      setState({ data, error: null, isLoading: false });
    } catch (error) {
      setState({
        data: null,
        error: error instanceof Error ? error.message : 'خطایی رخ داد.',
        isLoading: false,
      });
    }
  });

  useEffect(() => {
    void runQuery();
  }, dependencies);

  return {
    ...state,
    refetch: runQuery,
  };
}
