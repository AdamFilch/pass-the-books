import { focusManager, MutationCache, QueryClient } from '@tanstack/react-query';
import { AppState } from 'react-native';

import { toFailure, type Failure } from '@/lib/errors';

focusManager.setEventListener((setFocused) => {
  const subscription = AppState.addEventListener('change', (state) => setFocused(state === 'active'));
  return () => subscription.remove();
});

let report: (failure: Failure) => void = () => {};

export function onActionFailed(handler: (failure: Failure) => void) {
  report = handler;
}

export const queryClient: QueryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 30_000, retry: 1 },
    mutations: { retry: false },
  },
  mutationCache: new MutationCache({
    onError: (error) => report(toFailure(error)),
    onSettled: async () => {
      await queryClient.cancelQueries();
      await queryClient.invalidateQueries();
    },
  }),
});
