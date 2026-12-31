import { Pressable, type View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = {
  icon: IconName;
  label: string;
  onPress: () => void;
  badge?: 'dot' | number;
  quiet?: boolean;
  ref?: React.Ref<View>;
};

export function IconButton({ icon, label, onPress, badge, quiet, ref }: Props) {
  return (
    <Pressable
      ref={ref}
      accessibilityRole="button"
      accessibilityLabel={badge ? `${label}, ${badge === 'dot' ? '' : `${badge} `}new` : label}
      onPress={onPress}
      className={`h-11 w-11 items-center justify-center rounded-full border active:opacity-60 ${quiet ? 'border-disabled bg-disabled' : 'border-line bg-surface'}`}>
      <Icon name={icon} size={22} />
      {badge === 'dot' ? (
        <Box className="absolute right-2.5 top-2.5 h-3 w-3 rounded-full border-2 border-surface bg-terracotta" />
      ) : badge ? (
        <Box className="absolute -right-0.5 -top-0.5 h-5 min-w-5 items-center justify-center rounded-full bg-primary px-1">
          <Text allowFontScaling={false} className="type-pill font-semibold! text-surface">
            {badge}
          </Text>
        </Box>
      ) : null}
    </Pressable>
  );
}
