import { Pressable } from 'react-native';

import { Icon } from '@/components/icon';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = {
  title: string;
  subtitle?: string;
  trailing?: React.ReactNode;
  chevron?: boolean;
  danger?: boolean;
  onPress?: () => void;
};

export const rowClassName = 'min-h-[52px] flex-row items-center gap-3 bg-surface px-4 py-2.5';

export function ListRow({ title, subtitle, trailing, chevron, danger, onPress }: Props) {
  const content = (
    <>
      <Box className="flex-1">
        <Text className={`type-body ${danger ? 'text-danger' : ''}`}>{title}</Text>
        {subtitle ? <Text className="type-secondary text-sub">{subtitle}</Text> : null}
      </Box>
      {typeof trailing === 'string' ? (
        <Text className="type-secondary shrink text-sub">{trailing}</Text>
      ) : (
        <Box>{trailing}</Box>
      )}
      {chevron ? <Icon name="chevron" size={16} className="text-icon-muted" /> : null}
    </>
  );

  return onPress ? (
    <Pressable accessibilityRole="button" onPress={onPress} className={`${rowClassName} active:opacity-60`}>
      {content}
    </Pressable>
  ) : (
    <Box accessible className={rowClassName}>
      {content}
    </Box>
  );
}
