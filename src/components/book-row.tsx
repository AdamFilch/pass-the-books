import { Pressable } from 'react-native';

import { Cover, coverLabel, type CoverBook, type CoverPill } from '@/components/cover';
import { Icon } from '@/components/icon';
import { rowClassName } from '@/components/list-row';
import { Pill } from '@/components/pill';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = { book: CoverBook; subtitle?: string; pill?: CoverPill; onPress?: () => void };

export function BookRow({ book, subtitle, pill, onPress }: Props) {
  const label = [coverLabel(book), subtitle, pill?.label].filter(Boolean).join(', ');
  const content = (
    <>
      <Box aria-hidden>
        <Cover book={book} width={44} even />
      </Box>
      <Box className="flex-1 gap-0.5">
        <Text className="type-h3 text-ink">{book.title}</Text>
        {subtitle ? <Text className="type-secondary text-sub">{subtitle}</Text> : null}
        {pill ? <Pill status={pill.status} label={pill.label} /> : null}
      </Box>
      {onPress ? <Icon name="chevron" size={16} className="text-icon-muted" /> : null}
    </>
  );

  return onPress ? (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} className={`${rowClassName} active:opacity-60`}>
      {content}
    </Pressable>
  ) : (
    <Box accessible accessibilityLabel={label} className={rowClassName}>
      {content}
    </Box>
  );
}
