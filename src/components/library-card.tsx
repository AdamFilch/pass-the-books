import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import type { Tables } from '@/lib/database.types';

type Props = {
  club: string;
  role: string;
  name: string;
  username: string;
  since?: string;
  limit: number;
  out: Pick<Tables<'books'>, 'cloth'>[];
};

const heights = [46, 38, 52, 42, 48, 36, 50, 40, 44, 54];

const colours = ['bg-warm', 'bg-terracotta', 'bg-tint', 'bg-sand'];

const clubType = { fontSize: 15, lineHeight: 20 };

const nameType = { fontSize: 28, lineHeight: 34 };

export function LibraryCard({ club, role, name, username, since, limit, out }: Props) {
  const count = `${out.length} of ${limit} books out`;

  return (
    <Box
      accessible
      accessibilityLabel={`${name}, ${role.toLowerCase()}, ${count}`}
      className="min-h-[206px] justify-between gap-5 rounded-xl bg-primary p-[18px]">
      <Box className="flex-row justify-between gap-3">
        <Text className="type-h3 shrink text-surface" style={clubType}>{club}</Text>
        <Text className="type-h3 text-card-sub" style={clubType}>{role}</Text>
      </Box>
      <Box>
        <Text className="type-h3 text-surface" style={nameType}>{name}</Text>
        <Text className="type-secondary text-card-sub">{since ? `@${username}, since ${since}` : `@${username}`}</Text>
      </Box>
      <Box className="flex-row flex-wrap items-end justify-between gap-3">
        <Text className="type-secondary text-card-sub">{count}</Text>
        <Box aria-hidden className="flex-row items-end gap-[3px] border-b-4 border-sand px-2">
          {Array.from({ length: limit }, (_, index) => (
            <Box
              key={index}
              testID="spine"
              className={`w-3.5 rounded-t-sm ${out[index] ? colours[out[index].cloth] : 'border border-b-0 border-card-line'}`}
              style={{ height: heights[index] }}
            />
          ))}
        </Box>
      </Box>
    </Box>
  );
}
