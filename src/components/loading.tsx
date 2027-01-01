import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';

import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

export function Block({ className = '' }: { className?: string }) {
  return <Box aria-hidden className={`rounded-lg bg-track ${className}`} />;
}

export function Loading({ status, children }: { status: string; children: React.ReactNode }) {
  useEffect(() => {
    AccessibilityInfo.announceForAccessibility(status);
  }, [status]);

  return (
    <Box accessibilityState={{ busy: true }} className="gap-3">
      <Text className="type-secondary text-sub">{status}</Text>
      {children}
    </Box>
  );
}
