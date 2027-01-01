import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';

const statuses = {
  available: { box: 'bg-available', text: 'text-available-foreground' },
  loan: { box: 'bg-loan', text: 'text-loan-foreground' },
  late: { box: 'bg-late', text: 'text-late-foreground' },
  club: { box: 'bg-club', text: 'text-club-foreground' },
};

export type PillStatus = keyof typeof statuses;

export function Pill({ status, label }: { status: PillStatus; label: string }) {
  return (
    <Box className={`self-start rounded-full px-2.5 py-1 ${statuses[status].box}`}>
      <Text className={`type-pill ${statuses[status].text}`}>{label}</Text>
    </Box>
  );
}
