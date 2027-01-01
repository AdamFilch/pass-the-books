import { Pressable } from 'react-native';

import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

type Props<T extends string> = {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
};

export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <Box accessibilityLabel={label} className="flex-row gap-0.5 rounded-xl bg-track p-[3px]">
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => onChange(option.value)}
            className={`min-h-11 flex-1 items-center justify-center rounded-[9px] p-1 ${selected ? 'bg-surface' : ''}`}>
            <Text className={`type-secondary text-center font-semibold! ${selected ? 'text-primary' : 'text-sub'}`}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </Box>
  );
}
