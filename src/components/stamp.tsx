import Animated, { Easing, Keyframe, useReducedMotion } from 'react-native-reanimated';

import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { sentenceDate, shortDate } from '@/lib/dates';

export type StampProps = { loanId: string; landing?: boolean } & (
  | { kind: 'out' | 'back'; date: string }
  | { kind: 'ended'; ending: 'lost' | 'damaged' | 'closed' }
);

const endings = { lost: 'Lost', damaged: 'Damaged', closed: 'Closed' };
const colours = { out: 'border-primary text-primary', back: 'border-rust text-rust', ended: 'border-danger text-danger' };

const easing = Easing.bezier(0.2, 0.9, 0.3, 1);
const land = new Keyframe({
  0: { opacity: 0, transform: [{ scale: 2.6 }, { rotate: '9deg' }] },
  55: { opacity: 1, transform: [{ scale: 0.92 }, { rotate: '0deg' }], easing },
  100: { opacity: 1, transform: [{ scale: 1 }, { rotate: '0deg' }], easing },
})
  .duration(420)
  .delay(420);

export function stampTilt(loanId: string, kind: StampProps['kind']) {
  const hash = [...`${loanId}:${kind}`].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) | 0, 0);
  return (Math.abs(hash) % 7) - 3;
}

export function Stamp(props: StampProps) {
  const reducedMotion = useReducedMotion();
  const label =
    props.kind === 'ended'
      ? endings[props.ending]
      : `${props.kind === 'out' ? 'Out' : 'Back'} ${sentenceDate(props.date)}`;
  const [border, text] = colours[props.kind].split(' ');

  return (
    <Animated.View entering={props.landing && !reducedMotion ? land : undefined} style={{ alignSelf: 'flex-start' }}>
      <Box
        accessible
        accessibilityRole="image"
        accessibilityLabel={label}
        className={`rounded-[3px] border-[1.5px] px-1.5 py-[3px] ${border}`}
        style={{ transform: [{ rotate: `${stampTilt(props.loanId, props.kind)}deg` }] }}>
        <Text className={`type-stamp ${text}`}>{props.kind === 'ended' ? endings[props.ending] : shortDate(props.date)}</Text>
      </Box>
    </Animated.View>
  );
}
