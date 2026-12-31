import { Children } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '@/components/ui/box';

export const LARGE_TEXT = 1.35;

export function Dock({ children }: { children: React.ReactNode }) {
  const { fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const stacked = fontScale >= LARGE_TEXT;

  return (
    <Box
      testID="dock"
      className={`gap-2 border-t border-line bg-canvas px-4 pt-3 ${stacked ? 'flex-col' : 'flex-row'}`}
      style={{ paddingBottom: Math.max(insets.bottom, 12) }}>
      {Children.toArray(children).map((child, index) => (
        <Box key={index} className={stacked ? undefined : 'flex-1'}>
          {child}
        </Box>
      ))}
    </Box>
  );
}
