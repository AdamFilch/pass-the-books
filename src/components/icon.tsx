import { styled } from 'nativewind';
import Svg, { Circle, Path } from 'react-native-svg';

export const StyledSvg = styled(Svg, {
  className: { target: 'style', nativeStyleMapping: { color: 'color' } },
});

const icons = {
  back: <Path d="m15 5-7 7 7 7" />,
  chevron: <Path d="m9 5 7 7-7 7" />,
  close: <Path d="m7 7 10 10M17 7 7 17" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  shelf: <Path d="M3 19h18M6 19V7h4v12M10 19V5h4v14M15 19l2-11 3 .6-2 10.4" />,
  updown: <Path d="m7.5 9 4.5-4.5L16.5 9M7.5 15l4.5 4.5 4.5-4.5" />,
  bell: (
    <>
      <Path d="M6 9.5a6 6 0 0 1 12 0c0 5.5 2.3 6.5 2.3 6.5H3.7S6 15 6 9.5" />
      <Path d="M10 19.5a2.2 2.2 0 0 0 4 0" />
    </>
  ),
  more: (
    <>
      <Circle cx="5.5" cy="12" r="1" />
      <Circle cx="12" cy="12" r="1" />
      <Circle cx="18.5" cy="12" r="1" />
    </>
  ),
};

export type IconName = keyof typeof icons;

export function Icon({ name, size = 24, className = 'text-ink' }: { name: IconName; size?: number; className?: string }) {
  return (
    <StyledSvg
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round">
      {icons[name]}
    </StyledSvg>
  );
}
