import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { createRef } from 'react';
import { AccessibilityInfo, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Sheet } from '@/components/sheet';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

function sheet(isOpen: boolean, onClose: () => void, returnFocusRef?: React.RefObject<View | null>) {
  return (
    <SafeAreaProvider initialMetrics={metrics}>
      <GluestackUIProvider mode="light">
        <View ref={returnFocusRef} />
        <Sheet isOpen={isOpen} onClose={onClose} title="Ask for more time" returnFocusRef={returnFocusRef} />
      </GluestackUIProvider>
    </SafeAreaProvider>
  );
}

test('Close closes the sheet', async () => {
  const onClose = jest.fn();
  await render(sheet(true, onClose));
  await fireEvent.press(screen.getByRole('button', { name: 'Close' }));
  expect(onClose).toHaveBeenCalled();
});

test('the Android back button closes the sheet', async () => {
  const onClose = jest.fn();
  await render(sheet(true, onClose));
  await fireEvent(screen.getByText('Ask for more time'), 'requestClose');
  expect(onClose).toHaveBeenCalled();
});

test('focus moves to the title and returns to the opener', async () => {
  jest.useFakeTimers();
  const focus = jest.spyOn(AccessibilityInfo, 'sendAccessibilityEvent').mockImplementation(() => {});
  const opener = createRef<View>();
  const view = await render(sheet(true, () => {}, opener));

  await fireEvent(screen.getByRole('header', { name: 'Ask for more time' }), 'layout');
  expect(focus).toHaveBeenCalledTimes(1);

  await view.rerender(sheet(false, () => {}, opener));
  await act(async () => {
    jest.runAllTimers();
  });
  expect(focus).toHaveBeenLastCalledWith(opener.current, 'focus');
  jest.useRealTimers();
});
