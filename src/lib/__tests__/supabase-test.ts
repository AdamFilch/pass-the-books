import { queryClient } from '@/lib/query-client';

jest.mock('@react-native-async-storage/async-storage', () =>
  jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'),
);

afterEach(() => {
  queryClient.clear();
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('a read that cannot reach the server is tried twice in all', async () => {
  jest.useFakeTimers();
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'http://127.0.0.1:1';
  process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY = 'test';
  const request = jest.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Network request failed'));
  const { supabase } = jest.requireActual<typeof import('@/lib/supabase')>('@/lib/supabase');
  await supabase.auth.stopAutoRefresh();

  const read = queryClient
    .fetchQuery({ queryKey: ['clubs'], queryFn: async () => supabase.from('clubs').select('id').throwOnError() })
    .catch((error: Error) => error.message);
  await jest.advanceTimersByTimeAsync(60_000);

  expect(await read).toContain('Network request failed');
  expect(request).toHaveBeenCalledTimes(2);
});
