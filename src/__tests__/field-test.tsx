import { fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo } from 'react-native';

import { Field, pickedValue } from '@/components/field';

test('the error replaces the hint and is read aloud', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  const field = (error?: string) => (
    <Field label="Title" value="" onChange={() => {}} hint="Up to 120 letters." error={error} />
  );
  const view = await render(field());
  expect(screen.getByText('Up to 120 letters.')).toBeOnTheScreen();
  expect(announce).not.toHaveBeenCalled();

  await view.rerender(field('Add the title.'));
  expect(screen.getByText('Add the title.')).toBeOnTheScreen();
  expect(screen.queryByText('Up to 120 letters.')).toBeNull();
  expect(announce).toHaveBeenCalledWith('Add the title.');
  expect(screen.getByLabelText('Title')).toBeOnTheScreen();
});

test('picked dates and times keep the local day and hour', () => {
  const picked = new Date(2027, 0, 5, 9, 7);
  expect(pickedValue('date', picked)).toBe('2027-01-05');
  expect(pickedValue('time', picked)).toBe('09:07');
});

test.each([
  ['date', '2026-12-30', 'Date, Wednesday 30 December'],
  ['time', '15:00', 'Date, 3:00 pm'],
] as const)('a %s field follows the writing rules', async (type, value, label) => {
  await render(<Field label="Date" type={type} value={value} onChange={() => {}} />);
  expect(screen.getByRole('button', { name: label })).toBeOnTheScreen();
});

test('a select follows a value that changes from outside', async () => {
  const options = [
    { value: 'fiction', label: 'Fiction' },
    { value: 'history', label: 'History' },
  ];
  const field = (value: string) => (
    <Field label="Genre" type="select" options={options} value={value} onChange={() => {}} />
  );
  const view = await render(field(''));
  await view.rerender(field('history'));
  expect(screen.getByText('History')).toBeOnTheScreen();
  await view.rerender(field('fiction'));
  expect(screen.getByText('Fiction')).toBeOnTheScreen();
  expect(screen.queryByText('History')).toBeNull();
});

test.each([
  ['date', '2027-01-05'],
  ['time', '09:07'],
] as const)('opening an empty %s field on iPhone saves the value the picker shows', async (type, value) => {
  jest.useFakeTimers({ now: new Date(2027, 0, 4, 23, 50) });
  const onChange = jest.fn();
  await render(<Field label="When" type={type} value="" onChange={onChange} />);
  jest.setSystemTime(new Date(2027, 0, 5, 9, 7));
  await fireEvent.press(screen.getByRole('button'));
  expect(onChange).toHaveBeenCalledWith(value);
  jest.useRealTimers();
});

test('opening a filled date field keeps its value', async () => {
  const onChange = jest.fn();
  await render(<Field label="When" type="date" value="2026-12-30" onChange={onChange} />);
  await fireEvent.press(screen.getByRole('button'));
  expect(onChange).not.toHaveBeenCalled();
});

test('a long note is capped so it scrolls inside itself', async () => {
  await render(<Field label="Note" type="multiline" value="" onChange={() => {}} />);
  expect(screen.getByLabelText('Note').props.className).toContain('max-h-60');
});
