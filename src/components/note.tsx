import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

export function Note({ text, bad }: { text: string; bad?: boolean }) {
  return (
    <Box className={`rounded-xl px-4 py-3.5 ${bad ? 'bg-late' : 'bg-tint'}`}>
      <Text className={`type-body ${bad ? 'text-danger' : ''}`}>{text}</Text>
    </Box>
  );
}
