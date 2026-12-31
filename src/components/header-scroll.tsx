import { useRef, useState } from 'react';
import { ScrollView, type ScrollViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = ScrollViewProps & {
  title: string;
  left?: React.ReactNode;
  right?: React.ReactNode;
  largeTitleRight?: React.ReactNode;
};

export function HeaderScroll({ title, left, right, largeTitleRight, children, ...props }: Props) {
  const insets = useSafeAreaInsets();
  const [collapsed, setCollapsed] = useState(false);
  const titleBottom = useRef(Infinity);

  return (
    <Box className="flex-1 bg-canvas">
      <Box
        className={`border-b bg-canvas ${collapsed ? 'border-line' : 'border-transparent'}`}
        style={{ paddingTop: insets.top }}>
        <Box className="min-h-[52px] flex-row items-center gap-2 px-4">
          {left}
          <Box className="flex-1" aria-hidden>
            {collapsed ? (
              <Text numberOfLines={1} maxFontSizeMultiplier={1.35} className="type-h3 text-center">
                {title}
              </Text>
            ) : null}
          </Box>
          {right ?? (left ? <Box className="w-11" /> : null)}
        </Box>
      </Box>
      <ScrollView
        {...props}
        scrollEventThrottle={16}
        onScroll={(event) => setCollapsed(event.nativeEvent.contentOffset.y > titleBottom.current)}
        contentContainerClassName="px-4 pb-8">
        <Box
          className="mb-5 mt-1 min-h-12 flex-row items-center justify-between gap-3"
          onLayout={(event) => {
            titleBottom.current = event.nativeEvent.layout.y + event.nativeEvent.layout.height;
          }}>
          <Text accessibilityRole="header" className="type-h1 flex-1">
            {title}
          </Text>
          {largeTitleRight}
        </Box>
        {children}
      </ScrollView>
    </Box>
  );
}
