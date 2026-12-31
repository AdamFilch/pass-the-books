import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

export default function HomeScreen() {
  return (
    <Box className="flex-1 items-center justify-center bg-canvas px-4">
      <Text accessibilityRole="header" className="type-h1 text-center">
        Pass The Books
      </Text>
    </Box>
  );
}
