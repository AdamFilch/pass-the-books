import { focusManager, QueryObserver } from '@tanstack/react-query';

import { onActionFailed, queryClient } from '@/lib/query-client';

afterEach(() => queryClient.clear());

const act = (mutationFn: () => Promise<unknown>) =>
  queryClient.getMutationCache().build(queryClient, { mutationFn }).execute(undefined);

test.each([
  ['successful', () => Promise.resolve('done')],
  ['refused', () => Promise.reject({ code: 'P0001', message: 'book_gone' })],
])('after a %s action only queries on screen are fetched again', async (_, action) => {
  const onScreen = jest.fn(async () => 'a');
  const offScreen = jest.fn(async () => 'b');
  await queryClient.prefetchQuery({ queryKey: ['off'], queryFn: offScreen });
  const unsubscribe = new QueryObserver(queryClient, { queryKey: ['on'], queryFn: onScreen }).subscribe(
    () => {},
  );
  await queryClient.ensureQueryData({ queryKey: ['on'], queryFn: onScreen });

  await act(action).catch(() => {});

  expect(onScreen).toHaveBeenCalledTimes(2);
  expect(offScreen).toHaveBeenCalledTimes(1);
  expect(queryClient.getQueryState(['off'])?.isInvalidated).toBe(true);
  unsubscribe();
});

test.each([
  ['successful', () => Promise.resolve('done')],
  ['refused', () => Promise.reject({ code: 'P0001', message: 'book_gone' })],
])('a first load that overlaps a %s action is fetched again', async (_, action) => {
  let server = 'old';
  const answers: (() => void)[] = [];
  const read = () => {
    const seen = server;
    return new Promise<string>((resolve) => answers.push(() => resolve(seen)));
  };
  const onScreen = new QueryObserver(queryClient, { queryKey: ['on'], queryFn: read });
  const offScreen = jest.fn(read);
  const unsubscribe = onScreen.subscribe(() => {});
  const left = queryClient.prefetchQuery({ queryKey: ['off'], queryFn: offScreen });

  server = 'new';
  const acting = act(action).catch(() => {});
  await new Promise((resolve) => setTimeout(resolve));
  answers.forEach((answer) => answer());
  await acting;
  await left;

  expect(onScreen.getCurrentResult()).toMatchObject({ data: 'new', status: 'success', fetchStatus: 'idle' });
  expect(offScreen).toHaveBeenCalledTimes(1);
  expect(queryClient.getQueryData(['off'])).toBeUndefined();
  unsubscribe();
});

test('a refused action reaches the handler once and is not retried', async () => {
  const handler = jest.fn();
  const action = jest.fn(() => Promise.reject({ code: 'P0001', message: 'book_gone' }));
  onActionFailed(handler);

  await act(action).catch(() => {});

  expect(action).toHaveBeenCalledTimes(1);
  expect(handler.mock.calls).toEqual([[{ code: 'book_gone', text: 'This book left the shelf.' }]]);
});

test('queries stay fresh for 30 seconds and retry once', () => {
  expect(queryClient.getDefaultOptions().queries).toMatchObject({ staleTime: 30_000, retry: 1 });
});

test('the app returning to the front counts as focus', () => {
  const { AppState } = jest.requireActual<typeof import('react-native')>('react-native');
  const listen = jest.spyOn(AppState, 'addEventListener');
  const seen = jest.fn();
  const unsubscribe = focusManager.subscribe(seen);
  queryClient.mount();

  const change = listen.mock.calls.at(-1)?.[1] as (state: string) => void;
  change('background');
  change('active');

  expect(seen.mock.calls).toEqual([[false], [true]]);
  queryClient.unmount();
  unsubscribe();
  listen.mockRestore();
});
