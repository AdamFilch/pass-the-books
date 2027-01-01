import { Pressable, useWindowDimensions } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import { Cover, coverLabel, type CoverBook, type CoverPill } from '@/components/cover';
import { Icon } from '@/components/icon';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = {
  book: CoverBook;
  cue: string;
  club?: boolean;
  onLoan?: boolean;
  borrowed?: CoverPill;
  dimmed?: boolean;
  glowing?: boolean;
  onPress: () => void;
};

export function useCaptionHeight() {
  const { fontScale } = useWindowDimensions();
  return { title: 34 * fontScale, total: 10 + 50 * fontScale };
}

const glow = { boxShadow: '0px 8px 30px 8px #c86b4a9e, 0px 0px 64px 18px #e9b94e80' };

const pulse = {
  animationName: { from: { opacity: 0.6 }, to: { opacity: 1 } },
  animationDuration: 1600,
  animationIterationCount: 'infinite',
  animationDirection: 'alternate',
} as const;

export function ShelfSpot({ book, cue, club, onLoan, borrowed, dimmed, glowing, onPress }: Props) {
  const caption = useCaptionHeight();
  const reduceMotion = useReducedMotion();
  const label = coverLabel(book, onLoan, borrowed);

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={glowing ? `${label}, the book you searched for` : label}
      accessibilityValue={{ text: cue }}
      onPress={onPress}
      className={`flex-1 active:opacity-60 ${dimmed ? 'opacity-25' : ''}`}>
      <Box className="justify-end" style={{ aspectRatio: 100 / 156 }}>
        <Box aria-hidden>
          {glowing ? (
            <Animated.View
              testID="glow"
              style={[{ position: 'absolute', top: 0, bottom: 0, left: 0, right: 0, borderRadius: 5 }, glow, reduceMotion ? null : pulse]}
            />
          ) : null}
          <Cover book={book} onLoan={onLoan} pill={borrowed} />
        </Box>
      </Box>
      <Box className="h-[11px]" />
      <Box className="pt-2" style={{ height: caption.total }}>
        <Box style={{ height: caption.title }}>
          <Text numberOfLines={2} className="type-shelf-title text-ink">
            {book.title}
          </Text>
        </Box>
        <Box className="mt-0.5 flex-row items-center gap-1">
          {club ? <Icon name="shelf" size={13} className="text-sub" /> : null}
          <Text numberOfLines={1} className="type-shelf-cue shrink text-sub">
            {cue}
          </Text>
        </Box>
      </Box>
    </Pressable>
  );
}
