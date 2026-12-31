import type { ScrollViewProps } from 'react-native';

import { HeaderScroll } from '@/components/header-scroll';

type Props = ScrollViewProps & { title: string; action?: React.ReactNode };

export function RootHeader({ action, ...props }: Props) {
  return <HeaderScroll {...props} largeTitleRight={action} />;
}
