import { fireEvent, render, screen } from '@testing-library/react-native';

import { Button } from '@/components/button';

test('a button calls its action', async () => {
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test('a loading button cannot be tapped', async () => {
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} loading />);
  const button = screen.getByRole('button', { name: 'Save' });
  await fireEvent.press(button);
  await fireEvent.press(button);
  expect(onPress).not.toHaveBeenCalled();
  expect(button).toBeBusy();
  expect(button).toBeDisabled();
});

test('a disabled button cannot be tapped', async () => {
  const onPress = jest.fn();
  await render(<Button label="Save" onPress={onPress} disabled />);
  await fireEvent.press(screen.getByRole('button', { name: 'Save' }));
  expect(onPress).not.toHaveBeenCalled();
});
