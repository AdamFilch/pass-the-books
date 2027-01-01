import { Pressable } from 'react-native';
import { Path } from 'react-native-svg';

import { StyledSvg } from '@/components/icon';
import { Box } from '@/components/ui/box';

const STAR = 'M12 2.600l2.900 6 6.500.9-4.700 4.600 1.100 6.500L12 17.500l-5.800 3.100 1.100-6.500L2.600 9.500l6.500-.9z';

type Props = { value: number; size?: number; onChange?: (value: number) => void };

function Star({ fill, size }: { fill: number; size: number }) {
  return (
    <Box style={{ width: size, height: size }}>
      <StyledSvg className="text-terracotta" width={size} height={size} viewBox="0 0 24 24">
        <Path d={STAR} fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinejoin="round" />
      </StyledSvg>
      <Box className="absolute left-0 top-0 overflow-hidden" style={{ width: size * fill }}>
        <StyledSvg className="text-terracotta" width={size} height={size} viewBox="0 0 24 24">
          <Path d={STAR} fill="currentColor" />
        </StyledSvg>
      </Box>
    </Box>
  );
}

export function Stars({ value, size, onChange }: Props) {
  const stars = [1, 2, 3, 4, 5];
  const fill = (star: number) => Math.max(0, Math.min(1, value - star + 1));

  if (!onChange) {
    return (
      <Box
        accessible
        accessibilityRole="image"
        accessibilityLabel={`${Number(value.toFixed(1))} out of 5 stars`}
        className="flex-row self-start">
        {stars.map((star) => (
          <Star key={star} fill={fill(star)} size={size ?? 18} />
        ))}
      </Box>
    );
  }

  return (
    <Box className="flex-row gap-1 self-start">
      {stars.map((star) => (
        <Pressable
          key={star}
          accessibilityRole="button"
          accessibilityLabel={`${star} star${star > 1 ? 's' : ''}`}
          accessibilityState={{ selected: value === star }}
          onPress={() => onChange(star)}
          className="h-[52px] w-[52px] items-center justify-center active:opacity-60">
          <Star fill={fill(star)} size={size ?? 38} />
        </Pressable>
      ))}
    </Box>
  );
}
