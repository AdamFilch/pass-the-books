import { Pressable } from 'react-native';

import { Text } from '@/components/ui/text';

export function TextLink({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="link"
      onPress={onPress}
      className="min-h-11 min-w-11 justify-center self-start active:opacity-60">
      <Text className="type-body font-semibold! text-primary">{label}</Text>
    </Pressable>
  );
}
