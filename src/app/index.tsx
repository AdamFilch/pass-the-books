import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

export default function HomeScreen() {
  return (
    <Box className="flex-1 items-center justify-center bg-background">
      <Text accessibilityRole="header" className="text-2xl font-bold">
        Pass The Books
      </Text>
    </Box>
  );
}
