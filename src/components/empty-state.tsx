import { Button } from '@/components/button';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props = { title: string; text: string; actionLabel?: string; onAction?: () => void };

export function EmptyState({ title, text, actionLabel, onAction }: Props) {
  return (
    <Box className="items-center gap-1.5 py-8">
      <Box aria-hidden className="h-[84px] flex-row items-end gap-[5px]">
        <Box className="h-[74px] w-5 rounded-t-sm bg-primary" />
        <Box className="h-16 w-5 rounded-t-sm bg-terracotta" />
        <Box
          className="ml-4 h-[70px] w-5 rounded-t-sm bg-warm"
          style={{ transform: [{ rotate: '-14deg' }], transformOrigin: 'left bottom' }}
        />
      </Box>
      <Box aria-hidden className="-mx-4 -mt-1.5 mb-3.5 h-[11px] self-stretch border-b-2 border-sand-dark bg-sand" />
      <Text accessibilityRole="header" className="type-h3 text-center">
        {title}
      </Text>
      <Text className="type-secondary text-center text-sub">{text}</Text>
      {actionLabel && onAction ? (
        <Box className="mt-2.5">
          <Button label={actionLabel} onPress={onAction} size="sm" />
        </Box>
      ) : null}
    </Box>
  );
}
