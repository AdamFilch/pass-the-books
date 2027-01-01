import { fireEvent, render, screen, within } from '@testing-library/react-native';
import { Platform, StyleSheet } from 'react-native';

import { Avatar } from '@/components/avatar';
import { BookRow } from '@/components/book-row';
import { Cover } from '@/components/cover';
import { LibraryCard } from '@/components/library-card';
import { Shelf } from '@/components/shelf';
import { ShelfSpot } from '@/components/shelf-spot';

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  return { __esModule: true, default: { View }, useReducedMotion: () => false };
});

const circe = { id: 'circe', title: 'Circe', author: 'Madeline Miller', cloth: 2, cover_url: null };
const pictured = { ...circe, cover_url: 'https://covers.openlibrary.org/b/id/1-M.jpg' };
const hidden = { includeHiddenElements: true };

test('a book without a picture shows the binding', async () => {
  await render(<Cover book={circe} />);
  expect(screen.getByText('Circe')).toBeOnTheScreen();
  expect(screen.getByText('Madeline Miller')).toBeOnTheScreen();
  expect(screen.queryByTestId('cover-image')).toBeNull();
});

test('a picture that fails gives way to the binding, and a new one is tried', async () => {
  const view = await render(<Cover book={pictured} />);
  expect(screen.queryByText('Circe')).toBeNull();
  await fireEvent(screen.getByTestId('cover-image'), 'error', { nativeEvent: { error: 'not found' } });
  expect(screen.getByText('Circe')).toBeOnTheScreen();
  await view.rerender(<Cover book={{ ...pictured, cover_url: 'https://covers.openlibrary.org/b/id/2-M.jpg' }} />);
  expect(screen.getByTestId('cover-image')).toBeOnTheScreen();
});

test('a cover on loan says so', async () => {
  await render(<Cover book={circe} onLoan />);
  expect(screen.getByRole('image', { name: 'Circe by Madeline Miller, on loan' })).toBeOnTheScreen();
  expect(screen.getByText('On loan')).toBeOnTheScreen();
});

test('a shelf spot is one button with its state and caption', async () => {
  const onPress = jest.fn();
  await render(
    <Shelf>
      <ShelfSpot book={circe} cue="Back 2 Jan" onLoan onPress={onPress} />
    </Shelf>,
  );
  const spot = screen.getByRole('button', { name: 'Circe by Madeline Miller, on loan' });
  expect(spot).toHaveAccessibilityValue({ text: 'Back 2 Jan' });
  await fireEvent.press(spot);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.queryByTestId('plank')).toBeNull();
  expect(screen.getByTestId('plank', hidden)).toBeOnTheScreen();
});

test('borrowed and searched books are described in words', async () => {
  await render(<ShelfSpot book={circe} cue="From Ana" borrowed={{ status: 'late', label: '4 days late' }} glowing onPress={jest.fn()} />);
  expect(screen.getByRole('button', { name: 'Circe by Madeline Miller, 4 days late, the book you searched for' })).toBeOnTheScreen();
});

test('a book row reads its book, subtitle and pill', async () => {
  await render(<BookRow book={circe} subtitle="@mira" pill={{ status: 'available', label: 'Available' }} />);
  expect(screen.getByLabelText('Circe by Madeline Miller, @mira, Available')).toBeOnTheScreen();
});

test('the library card reads as one element and has a spine for each book allowed', async () => {
  await render(<LibraryCard club="Pass The Story" role="Member" name="Nadia Rahman" username="nadia" limit={10} out={[circe, circe]} />);
  expect(screen.getByLabelText('Nadia Rahman, member, 2 of 10 books out')).toBeOnTheScreen();
  expect(screen.queryByTestId('spine')).toBeNull();
  expect(screen.getAllByTestId('spine', hidden)).toHaveLength(10);
});

test('a member keeps the same avatar colour and is hidden from screen readers', async () => {
  await render(
    <>
      <Avatar id="a1" name="Mira" />
      <Avatar id="a1" name="Mira" />
    </>,
  );
  expect(screen.queryByTestId('avatar')).toBeNull();
  const [first, second] = screen.getAllByTestId('avatar', hidden);
  expect(first.props.className).toBe(second.props.className);
});

test('a blank one-pixel picture gives way to the binding', async () => {
  await render(<Cover book={pictured} />);
  await fireEvent(screen.getByTestId('cover-image'), 'load', { nativeEvent: { source: { width: 1, height: 1 } } });
  expect(screen.getByText('Circe')).toBeOnTheScreen();
  expect(screen.queryByTestId('cover-image')).toBeNull();
});

test.each([
  ['ios', 1, undefined],
  ['android', 0, [{ grayscale: 1 }]],
] as const)('a cover on loan is greyed the %s way', async (os, overlays, filter) => {
  const original = Platform.OS;
  Platform.OS = os;
  await render(<Cover book={circe} onLoan />);
  expect(screen.queryAllByTestId('grey-overlay')).toHaveLength(overlays);
  expect(screen.getByTestId('cover-art')).toHaveStyle({ filter });
  Platform.OS = original;
});

test.each(['世界の終りとハードボイルド・ワンダーランド', 'Antidisestablishmentarianism'])('the title %s stays readable', async (title) => {
  await render(<Cover book={{ ...circe, title }} width={100} />);
  expect(StyleSheet.flatten(screen.getByText(title).props.style).fontSize).toBeGreaterThanOrEqual(8);
});

test.each([
  ['a shelf spot', <ShelfSpot key="spot" book={circe} cue="@mira" onPress={jest.fn()} />],
  ['a book row', <BookRow key="row" book={circe} onPress={jest.fn()} />],
])('the cover inside %s is not a second stop for screen readers', async (_, element) => {
  await render(element);
  expect(within(screen.getByRole('button')).queryByRole('image')).toBeNull();
  expect(screen.getByRole('image', hidden)).toBeOnTheScreen();
});

test('a pill on a cover stays on one line, shrinks to fit and stops growing at 1.8 times', async () => {
  await render(<Cover book={circe} onLoan />);
  const text = screen.getByText('On loan');
  expect(text).toHaveProp('maxFontSizeMultiplier', 1.8);
  expect(text).toHaveProp('numberOfLines', 1);
  expect(text).toHaveProp('adjustsFontSizeToFit', true);
});
