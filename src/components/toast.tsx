import { SlideInUp, useReducedMotion } from 'react-native-reanimated';

import { Toast, ToastTitle, useToast } from '@/components/ui/toast';

const TOAST_MS = 3800;

export function useShowToast() {
  const toast = useToast();
  const reducedMotion = useReducedMotion();

  return (text: string) => {
    toast.closeAll();
    toast.show({
      placement: 'top',
      duration: TOAST_MS,
      render: () => (
        <Toast
          entering={reducedMotion ? undefined : SlideInUp}
          className="mx-2.5 min-h-[52px] justify-center rounded-[28px] border-0 bg-[#000000] px-[22px] py-3">
          <ToastTitle className="type-body text-center text-surface">{text}</ToastTitle>
        </Toast>
      ),
    });
  };
}
