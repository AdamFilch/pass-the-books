import { render, screen } from '@testing-library/react-native';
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
