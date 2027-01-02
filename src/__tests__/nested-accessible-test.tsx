import { fireEvent, render, screen } from '@testing-library/react-native';
import { Pressable, Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import Gallery from '@/app/gallery';
import { GluestackUIProvider } from '@/components/ui/gluestack-ui-provider';

jest.mock('expo-router', () => ({ Redirect: () => null, router: {} }));
jest.mock('react-native-worklets', () => jest.requireActual('react-native-worklets/lib/module/mock'));
jest.mock('react-native-reanimated', () => ({ ...jest.requireActual('react-native-reanimated/mock'), useReducedMotion: () => false }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

type Node = typeof screen.container | string;

function textOf(node: Node): string {
  return typeof node === 'string' ? node : node.children.map(textOf).join(' ');
}

function nameOf(node: typeof screen.container) {
  const role = node.props.accessibilityRole ?? node.props.role ?? node.type;
  return `${role} "${node.props.accessibilityLabel ?? node.props.testID ?? textOf(node)}"`;
}

function nested(node: Node, outer?: typeof screen.container): string[] {
  if (typeof node === 'string' || node.props['aria-hidden'] || node.props.importantForAccessibility === 'no-hide-descendants') return [];
  const stop = node.props.accessible === true;
  const found = stop && outer ? [`${nameOf(node)} is inside ${nameOf(outer)}`] : [];
  return found.concat(node.children.flatMap((child) => nested(child, stop ? node : outer)));
}

test('the check names a screen-reader element inside another', async () => {
  await render(
    <Pressable accessibilityRole="button" accessibilityLabel="Row">
      <View accessible accessibilityRole="image" accessibilityLabel="Cover" />
      <Pressable>
        <Text>Renew</Text>
      </Pressable>
      <View aria-hidden>
        <View accessible accessibilityLabel="Hidden" />
      </View>
    </Pressable>,
  );
  expect(nested(screen.container)).toEqual(['image "Cover" is inside button "Row"', 'View "Renew" is inside button "Row"']);
});

test('the gallery has no screen-reader element inside another', async () => {
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <GluestackUIProvider mode="light">
        <Gallery />
      </GluestackUIProvider>
    </SafeAreaProvider>,
  );
  expect(nested(screen.container)).toEqual([]);

  await fireEvent.press(screen.getByRole('button', { name: 'RootHeader' }));
  await fireEvent.press(screen.getByRole('button', { name: 'Open the sheet' }));
  expect(screen.getByRole('button', { name: 'Close' })).toBeOnTheScreen();
  expect(nested(screen.container)).toEqual([]);
});
