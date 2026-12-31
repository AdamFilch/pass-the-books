import { Children } from 'react';

import { Box } from '@/components/ui/box';

export function ListGroup({ children }: { children: React.ReactNode }) {
  return (
    <Box className="overflow-hidden rounded-xl border border-line bg-surface">
      {Children.toArray(children).map((child, index) => (
        <Box key={index} className={index ? 'border-t border-line' : undefined}>
          {child}
        </Box>
      ))}
    </Box>
  );
}
