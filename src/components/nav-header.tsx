import { router } from 'expo-router';
import type { ScrollViewProps } from 'react-native';

import { HeaderScroll } from '@/components/header-scroll';
import { IconButton } from '@/components/icon-button';

type Props = ScrollViewProps & { title: string; action?: React.ReactNode; onBack?: () => void };

export function NavHeader({ action, onBack = () => router.back(), ...props }: Props) {
  return <HeaderScroll {...props} left={<IconButton icon="back" label="Back" onPress={onBack} />} right={action} />;
}
