import { Children } from 'react';

import { useCaptionHeight } from '@/components/shelf-spot';
import { Box } from '@/components/ui/box';

export function Shelf({ children }: { children: React.ReactNode }) {
  const caption = useCaptionHeight();
  const spots = Children.toArray(children);

  return (
    <Box className="-mx-4 mb-[22px] flex-row gap-3.5 px-4">
      <Box
        testID="plank"
        aria-hidden
        className="absolute left-0 right-0 h-[11px] border-b-2 border-sand-dark bg-sand"
        style={{ bottom: caption.total }}
      />
      {[0, 1, 2].map((index) => spots[index] ?? <Box key={index} className="flex-1" />)}
    </Box>
  );
}
