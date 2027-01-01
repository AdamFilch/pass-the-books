import { fireEvent, render, screen } from '@testing-library/react-native';

import { Stars } from '@/components/stars';

test('read-only stars are one labelled image', async () => {
  await render(<Stars value={4.5} />);
  expect(screen.getByRole('image', { name: '4.5 out of 5 stars' })).toBeOnTheScreen();
  expect(screen.queryByRole('button')).toBeNull();
});

test('editable stars are five buttons with the chosen one selected', async () => {
  const onChange = jest.fn();
  await render(<Stars value={3} onChange={onChange} />);

  expect(screen.getAllByRole('button').map((button) => button.props.accessibilityLabel)).toEqual([
    '1 star',
    '2 stars',
    '3 stars',
    '4 stars',
    '5 stars',
  ]);
  expect(screen.getByRole('button', { name: '3 stars' })).toBeSelected();
  expect(screen.getByRole('button', { name: '4 stars' })).not.toBeSelected();

  await fireEvent.press(screen.getByRole('button', { name: '5 stars' }));
  expect(onChange).toHaveBeenCalledWith(5);
});
