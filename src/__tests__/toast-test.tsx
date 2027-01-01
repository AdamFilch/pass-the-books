import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { AccessibilityInfo, Pressable, Text } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { useShowToast } from '@/components/toast';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  return {
    __esModule: true,
    default: { View, createAnimatedComponent: (component: unknown) => component },
    SlideInUp: 'SlideInUp',
    useReducedMotion: jest.fn(() => false),
  };
});

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

function Trigger() {
  const show = useShowToast();
  return (
    <Pressable onPress={() => show('Request sent.')}>
      <Text>Send</Text>
    </Pressable>
  );
}

const app = (
  <SafeAreaProvider initialMetrics={metrics}>
    <GluestackUIProvider mode="light">
      <Trigger />
    </GluestackUIProvider>
  </SafeAreaProvider>
);

function entering() {
  let node = screen.getByText('Request sent.').parent;
  while (node && !('entering' in node.props)) node = node.parent;
  return node?.props.entering;
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test.each([
  [false, 'SlideInUp'],
  [true, undefined],
])('with Reduce Motion %s the toast enters with %s', async (reduced, animation) => {
  jest.mocked(useReducedMotion).mockReturnValue(reduced);
  await render(app);
  await fireEvent.press(screen.getByText('Send'));
  expect(entering()).toBe(animation);
});

test('a toast is read aloud and leaves after 3.8 seconds', async () => {
  const announce = jest.spyOn(AccessibilityInfo, 'announceForAccessibility');
  await render(app);

  await fireEvent.press(screen.getByText('Send'));
  expect(screen.getByText('Request sent.')).toBeOnTheScreen();
  expect(announce).toHaveBeenCalledWith('Request sent.');

  await act(async () => {
    jest.advanceTimersByTime(3700);
  });
  expect(screen.getByText('Request sent.')).toBeOnTheScreen();

  await act(async () => {
    jest.advanceTimersByTime(100);
  });
  await act(async () => {
    jest.advanceTimersByTime(500);
  });
  expect(screen.queryByText('Request sent.')).toBeNull();
});
