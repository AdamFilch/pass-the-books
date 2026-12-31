import { render, screen } from '@testing-library/react-native';
import { Text, useWindowDimensions } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Dock } from '@/components/dock';

jest.mock('react-native/Libraries/Utilities/useWindowDimensions', () => ({ __esModule: true, default: jest.fn() }));

const metrics = { frame: { x: 0, y: 0, width: 390, height: 844 }, insets: { top: 47, left: 0, right: 0, bottom: 34 } };

test.each([
  [1, 'flex-row'],
  [2, 'flex-col'],
])('at text size %s the buttons lay out as %s', async (fontScale, direction) => {
  jest.mocked(useWindowDimensions).mockReturnValue({ fontScale, width: 390, height: 844, scale: 3 });
  await render(
    <SafeAreaProvider initialMetrics={metrics}>
      <Dock>
        <Text>Yes</Text>
        <Text>No</Text>
      </Dock>
    </SafeAreaProvider>,
  );
  expect(screen.getByTestId('dock').props.className).toContain(direction);
});
