import { render, screen } from '@testing-library/react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { Stamp, stampTilt } from '@/components/stamp';

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual('react-native');
  class Keyframe {
    duration() {
      return this;
    }
    delay() {
      return this;
    }
  }
  return {
    __esModule: true,
    default: { View },
    Easing: { bezier: () => 'bezier' },
    Keyframe,
    useReducedMotion: jest.fn(() => false),
  };
});

function entering() {
  let node = screen.getByText('3 Oct').parent;
  while (node && !('entering' in node.props)) node = node.parent;
  return node?.props.entering;
}

test('the tilt stays the same and within 3 degrees', () => {
  const tilts = Array.from({ length: 200 }, (_, index) => stampTilt(`loan-${index}`, 'out'));
  expect(Math.min(...tilts)).toBe(-3);
  expect(Math.max(...tilts)).toBe(3);
  expect(stampTilt('loan-7', 'out')).toBe(tilts[7]);
});

test.each([
  ['out', 'Out 3 October'],
  ['back', 'Back 3 October'],
] as const)('an %s stamp reads as "%s"', async (kind, label) => {
  await render(<Stamp kind={kind} loanId="a" date="2026-10-03" />);
  expect(screen.getByLabelText(label)).toBeOnTheScreen();
});

test.each([
  ['lost', 'Lost'],
  ['damaged', 'Damaged'],
  ['closed', 'Closed'],
] as const)('a %s ending is a red stamp', async (ending, label) => {
  await render(<Stamp kind="ended" loanId="a" ending={ending} />);
  expect(screen.getByText(label).props.className).toContain('text-danger');
});

test.each([
  [true, false, true],
  [true, true, false],
  [false, false, false],
])('landing %s with Reduce Motion %s animates: %s', async (landing, reduced, animates) => {
  jest.mocked(useReducedMotion).mockReturnValue(reduced);
  await render(<Stamp kind="out" loanId="a" date="2026-10-03" landing={landing} />);
  expect(Boolean(entering())).toBe(animates);
});
