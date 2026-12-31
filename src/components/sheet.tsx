import { useEffect, useRef } from 'react';
import { AccessibilityInfo, type Text as RNText, type View } from 'react-native';

import { IconButton } from '@/components/icon-button';
import {
  Actionsheet,
  ActionsheetBackdrop,
  ActionsheetContent,
  ActionsheetDragIndicatorWrapper,
  ActionsheetScrollView,
} from '@/components/ui/actionsheet';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

const CLOSE_MS = 260;

type Props = {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  text?: string;
  returnFocusRef?: React.RefObject<View | null>;
  children?: React.ReactNode;
};

export function Sheet({ isOpen, onClose, title, text, returnFocusRef, children }: Props) {
  const titleRef = useRef<RNText>(null);
  const wasOpen = useRef(isOpen);

  useEffect(() => {
    const closed = wasOpen.current && !isOpen;
    wasOpen.current = isOpen;
    if (!closed) return;
    const timer = setTimeout(() => {
      if (returnFocusRef?.current) AccessibilityInfo.sendAccessibilityEvent(returnFocusRef.current, 'focus');
    }, CLOSE_MS);
    return () => clearTimeout(timer);
  }, [isOpen, returnFocusRef]);

  return (
    <Actionsheet isOpen={isOpen} onClose={onClose} useRNModal>
      <ActionsheetBackdrop className="bg-ink/40" />
      <ActionsheetContent className="max-h-[85%] items-stretch rounded-t-[20px] border-t-0 bg-surface px-4 pb-safe-or-6 pt-2">
        <ActionsheetDragIndicatorWrapper className="gap-3 pb-3">
          <Box className="h-1 w-9 self-center rounded-full bg-icon-muted/40" />
          <Box className="flex-row items-start gap-3">
            <Text
              ref={titleRef}
              accessibilityRole="header"
              onLayout={() => {
                if (titleRef.current) AccessibilityInfo.sendAccessibilityEvent(titleRef.current, 'focus');
              }}
              className="type-h2 flex-1 pt-2">
              {title}
            </Text>
            <IconButton icon="close" label="Close" quiet onPress={onClose} />
          </Box>
        </ActionsheetDragIndicatorWrapper>
        <ActionsheetScrollView className="grow-0" contentContainerClassName="gap-4">
          {text ? <Text className="type-secondary text-sub">{text}</Text> : null}
          {children}
        </ActionsheetScrollView>
      </ActionsheetContent>
    </Actionsheet>
  );
}
