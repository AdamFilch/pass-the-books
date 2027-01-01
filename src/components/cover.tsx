import { Image } from 'expo-image';
import { useState } from 'react';
import { Platform, StyleSheet } from 'react-native';

import { Pill, type PillStatus } from '@/components/pill';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import type { Tables } from '@/lib/database.types';
import { pick } from '@/lib/pick';

export type CoverBook = Pick<Tables<'books'>, 'id' | 'title' | 'author' | 'cover_url' | 'cloth'>;

export type CoverPill = { status: PillStatus; label: string };

type Props = { book: CoverBook; width?: number; even?: boolean; onLoan?: boolean; pill?: CoverPill };

const cloths = ['bg-cloth-0', 'bg-cloth-1', 'bg-cloth-2', 'bg-cloth-3'];

const heights = [150, 144, 156];

export function coverLabel(book: CoverBook, onLoan?: boolean, pill?: CoverPill) {
  return [`${book.title} by ${book.author}`, onLoan && 'on loan', pill?.label].filter(Boolean).join(', ');
}

export function Cover({ book, width, even, onLoan, pill }: Props) {
  const [measured, setMeasured] = useState(104);
  const [failed, setFailed] = useState<string>();
  const [natural, setNatural] = useState<{ url: string; height: number }>();

  const url = book.cover_url !== failed ? book.cover_url : null;
  const height = even ? 150 : natural && natural.url === url ? natural.height : pick(book.id, heights);
  const size = width ?? measured;
  const words = book.title.replace(/[\u3000-\u9fff\uff00-\uffef]/g, ' ').split(' ');
  const longest = Math.max(...words.map((word) => word.length));
  const titleSize = (size * Math.max(8, Math.min(11, 90 / longest))) / 100;
  const shownPill = pill ?? (onLoan ? { status: 'loan' as const, label: 'On loan' } : undefined);

  return (
    <Box
      accessible
      accessibilityRole="image"
      accessibilityLabel={coverLabel(book, onLoan, pill)}
      onLayout={width ? undefined : (event) => setMeasured(event.nativeEvent.layout.width)}
      style={{ width: width ?? '100%', aspectRatio: 100 / height }}>
      <Box
        testID="cover-art"
        className={`flex-1 overflow-hidden rounded-l-[3px] rounded-r-[5px] border border-ink/15 ${cloths[book.cloth]}`}
        style={{
          isolation: 'isolate',
          opacity: onLoan ? 0.6 : 1,
          filter: onLoan && Platform.OS === 'android' ? [{ grayscale: 1 }] : undefined,
        }}>
        {url ? (
          <Image
            testID="cover-image"
            source={url}
            recyclingKey={url}
            contentFit="cover"
            style={StyleSheet.absoluteFill}
            onError={() => setFailed(url)}
            onLoad={({ source }) => {
              if (source.width === 1 && source.height === 1) {
                setFailed(url);
              } else if (source.width) {
                setNatural({ url, height: Math.min(156, Math.max(144, (100 * source.height) / source.width)) });
              }
            }}
          />
        ) : (
          <Box className="absolute left-[15%] right-[11%] top-[22%] rounded-sm bg-canvas" style={{ paddingVertical: size * 0.08, paddingHorizontal: size * 0.04, gap: size * 0.03 }}>
            <Text
              allowFontScaling={false}
              numberOfLines={4}
              className="type-h3 text-center text-ink"
              style={{ fontSize: titleSize, lineHeight: titleSize * 1.15 }}>
              {book.title}
            </Text>
            {size > 90 ? (
              <Text
                allowFontScaling={false}
                numberOfLines={2}
                className="text-center text-ink"
                style={{ fontSize: size * 0.08, lineHeight: size * 0.096 }}>
                {book.author}
              </Text>
            ) : null}
          </Box>
        )}
        <Box className="absolute bottom-0 left-0 top-0 w-[4.5%] bg-ink/10" />
        {onLoan && Platform.OS !== 'android' ? <Box testID="grey-overlay" style={[StyleSheet.absoluteFill, { backgroundColor: '#808080', mixBlendMode: 'saturation' }]} /> : null}
      </Box>
      {shownPill ? (
        <Box className="absolute bottom-1.5 left-[5px]">
          <Pill status={shownPill.status} label={shownPill.label} maxFontSizeMultiplier={1.8} />
        </Box>
      ) : null}
    </Box>
  );
}
