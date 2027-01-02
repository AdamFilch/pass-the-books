import { fireEvent, render, screen } from '@testing-library/react-native';

import { CheckoutCard, type CardRow } from '@/components/checkout-card';

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  class Keyframe {
    duration() {
      return this;
    }
    delay() {
      return this;
    }
  }
  return {
    __esModule: true,
    default: { View },
    Easing: { bezier: () => 'bezier' },
    Keyframe,
    useReducedMotion: () => false,
  };
});

const book = { title: 'Circe', author: 'Madeline Miller', number: 11 };
const empty = 'Nobody has borrowed this one yet. Someone has to be first.';
const past: CardRow = { type: 'past', loanId: '1', name: 'Ana', out: '2026-10-03', back: '2026-10-17' };
const current: CardRow = { type: 'current', loanId: '2', name: 'Theo', out: '2026-11-02', due: '2027-01-02' };

test.each<[CardRow, string]>([
  [past, 'Ana, out 3 October, back 17 October'],
  [{ type: 'ended', loanId: '3', name: 'Sam', out: '2026-10-03', ending: 'lost' }, 'Sam, out 3 October, lost'],
  [{ type: 'ended', loanId: '4', name: 'Sam', out: '2026-10-03', ending: 'damaged' }, 'Sam, out 3 October, damaged'],
  [{ type: 'ended', loanId: '5', name: null, out: '2026-10-03', ending: 'closed' }, 'Former member, out 3 October, closed'],
  [current, 'Theo, out 2 November, due 2 January'],
  [{ ...current, lateDays: 1 }, 'Theo, out 2 November, 1 day late'],
  [{ ...current, lateDays: 4 }, 'Theo, out 2 November, 4 days late'],
  [{ type: 'handover', name: 'Omar' }, 'Omar, in pencil for now'],
  [{ type: 'request', name: 'Nadia', status: 'asked' }, 'Nadia, in pencil, asked'],
  [{ type: 'request', name: 'Nadia', status: 'accepted' }, 'Nadia, in pencil, accepted'],
])('row %# is read as one sentence', async (row, sentence) => {
  await render(<CheckoutCard book={book} rows={[row]} />);
  expect(screen.getByLabelText(sentence)).toBeOnTheScreen();
  expect(screen.queryByText(empty)).toBeNull();
});

test('the waiting list shows a number and a separate ask link', async () => {
  const onAsk = jest.fn();
  await render(<CheckoutCard book={book} rows={[{ type: 'waiting', count: 2, lender: 'Mira', onAsk }]} />);
  expect(screen.getByText('2 on the waiting list')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('link', { name: 'Ask Mira' }));
  expect(onAsk).toHaveBeenCalled();
});

test('an empty card says so', async () => {
  await render(<CheckoutCard book={book} rows={[{ type: 'waiting', count: 0, lender: 'Mira' }]} />);
  expect(screen.getByText(empty)).toBeOnTheScreen();
  expect(screen.getByText('No one on the waiting list')).toBeOnTheScreen();
  expect(screen.queryByRole('link')).toBeNull();
});

test('a compact, limited card keeps the last loans and drops the book heading', async () => {
  await render(<CheckoutCard book={book} rows={[past, current]} limit={1} compact />);
  expect(screen.queryByText('Circe')).toBeNull();
  expect(screen.queryByText('Ana', { includeHiddenElements: true })).toBeNull();
  expect(screen.getByText('Theo', { includeHiddenElements: true })).toBeOnTheScreen();
});

test('the stamps in a row are hidden from screen readers', async () => {
  await render(<CheckoutCard book={book} rows={[past]} />);
  for (const label of ['Out 3 October', 'Back 17 October']) {
    expect(screen.queryByLabelText(label)).toBeNull();
    expect(screen.getByLabelText(label, { includeHiddenElements: true })).toBeOnTheScreen();
  }
});

test('a loan that is not late yet shows its due date', async () => {
  await render(<CheckoutCard book={book} rows={[{ ...current, lateDays: -3 }]} />);
  expect(screen.getByLabelText('Theo, out 2 November, due 2 January')).toBeOnTheScreen();
});

test('pencil text keeps its 15 point size next to its colour', async () => {
  await render(<CheckoutCard book={book} rows={[current, { type: 'waiting', count: 2, lender: 'Mira' }]} />);
  for (const text of ['due 2 Jan', '2 on the waiting list']) {
    expect(screen.getByText(text, { includeHiddenElements: true }).props.className).toContain('text-[15px]');
  }
});
