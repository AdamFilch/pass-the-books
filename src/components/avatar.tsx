import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { pick } from '@/lib/pick';

type Props = { id: string; name: string; size?: 'md' | 'xs' };

const colours = ['bg-avatar-0', 'bg-avatar-1', 'bg-avatar-2', 'bg-avatar-3', 'bg-avatar-4', 'bg-avatar-5'];

export function Avatar({ id, name, size = 'md' }: Props) {
  return (
    <Box
      testID="avatar"
      aria-hidden
      className={`items-center justify-center rounded-full ${size === 'xs' ? 'h-[26px] w-[26px] border-2 border-surface' : 'h-10 w-10'} ${pick(id, colours)}`}>
      <Text
        allowFontScaling={false}
        className="type-h3 text-ink"
        style={size === 'xs' ? { fontSize: 12, lineHeight: 16 } : { fontSize: 16, lineHeight: 20 }}>
        {[...name.trim()][0]?.toUpperCase()}
      </Text>
    </Box>
  );
}
