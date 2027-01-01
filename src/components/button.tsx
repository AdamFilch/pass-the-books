import type { View } from 'react-native';

import { Button as UIButton, ButtonSpinner, ButtonText } from '@/components/ui/button';

const variants = {
  primary: { box: 'bg-primary border-primary data-[active=true]:bg-primary-pressed', text: 'text-surface' },
  outline: { box: 'bg-surface border-line data-[active=true]:bg-surface data-[active=true]:opacity-60', text: 'text-primary' },
  'danger-outline': { box: 'bg-surface border-line data-[active=true]:bg-surface data-[active=true]:opacity-60', text: 'text-danger' },
  danger: { box: 'bg-danger border-danger data-[active=true]:bg-danger data-[active=true]:opacity-60', text: 'text-surface' },
  warm: { box: 'bg-warm border-warm data-[active=true]:bg-warm data-[active=true]:opacity-60', text: 'text-ink' },
  tint: { box: 'bg-tint border-tint data-[active=true]:bg-tint data-[active=true]:opacity-60', text: 'text-primary' },
};

export type ButtonProps = {
  label: string;
  onPress?: () => void;
  variant?: keyof typeof variants;
  size?: 'md' | 'sm';
  pill?: boolean;
  disabled?: boolean;
  loading?: boolean;
  ref?: React.Ref<View>;
};

export function Button({ label, onPress, variant = 'primary', size = 'md', pill, disabled, loading, ref }: ButtonProps) {
  const colors = disabled
    ? { box: 'bg-disabled border-disabled', text: 'text-sub' }
    : variants[variant];

  return (
    <UIButton
      ref={ref as React.ComponentProps<typeof UIButton>['ref']}
      onPress={onPress}
      isDisabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!(disabled || loading), busy: !!loading }}
      className={`h-auto border px-4 py-2.5 data-[disabled=true]:opacity-100 ${size === 'sm' ? 'min-h-11' : 'min-h-12'} ${pill ? 'rounded-full px-[18px]' : 'rounded-[10px]'} ${colors.box}`}>
      {loading ? <ButtonSpinner className={colors.text} /> : null}
      <ButtonText className={`type-button shrink text-center ${colors.text}`}>{label}</ButtonText>
    </UIButton>
  );
}
