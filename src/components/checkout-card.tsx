import { useWindowDimensions } from 'react-native';

import { LARGE_TEXT } from '@/components/dock';
import { Stamp } from '@/components/stamp';
import { TextLink } from '@/components/text-link';
import { Box } from '@/components/ui/box';
import { Text } from '@/components/ui/text';
import { sentenceDate, shortDate } from '@/lib/dates';

type Reader = { name?: string | null };
type Loan = Reader & { loanId: string; out: string };

type LoanRow =
  | (Loan & { type: 'past'; back: string })
  | (Loan & { type: 'ended'; ending: 'lost' | 'damaged' | 'closed' })
  | (Loan & { type: 'current'; due: string; lateDays?: number });

export type CardRow =
  | LoanRow
  | (Reader & { type: 'handover' })
  | (Reader & { type: 'request'; status: 'asked' | 'accepted' })
  | { type: 'waiting'; count: number; lender: string; onAsk?: () => void };

type Props = {
  book: { title: string; author: string; number: number };
  rows: CardRow[];
  limit?: number;
  landing?: 'out' | 'back';
  compact?: boolean;
};

const pencil = 'type-card-name !text-[15px] !font-normal';
const OUT_WIDTH = 70;
const BACK_WIDTH = 88;

function isLoan(row: CardRow): row is LoanRow {
  return row.type === 'past' || row.type === 'ended' || row.type === 'current';
}

function late(days: number) {
  return `${days} day${days === 1 ? '' : 's'} late`;
}

function EntryRow({ row, landing }: { row: Exclude<CardRow, { type: 'waiting' }>; landing?: 'out' | 'back' }) {
  const { fontScale } = useWindowDimensions();
  const stacked = fontScale >= LARGE_TEXT;
  const name = row.name || 'Former member';
  const outWidth = stacked ? undefined : { width: OUT_WIDTH * fontScale };
  const backWidth = stacked ? undefined : { width: BACK_WIDTH * fontScale };
  const pencilled = !isLoan(row);

  let sentence: string;
  let out: React.ReactNode = null;
  let back: React.ReactNode;

  if (row.type === 'handover' || row.type === 'request') {
    const note = row.type === 'handover' ? 'in pencil for now' : `in pencil, ${row.status}`;
    sentence = `${name}, ${note}`;
    back = <Text className={`${pencil} text-pencil`}>{note}</Text>;
  } else {
    sentence = `${name}, out ${sentenceDate(row.out)}, `;
    out = <Stamp kind="out" loanId={row.loanId} date={row.out} landing={landing === 'out'} />;
    if (row.type === 'past') {
      sentence += `back ${sentenceDate(row.back)}`;
      back = <Stamp kind="back" loanId={row.loanId} date={row.back} landing={landing === 'back'} />;
    } else if (row.type === 'ended') {
      sentence += row.ending;
      back = <Stamp kind="ended" loanId={row.loanId} ending={row.ending} landing={landing === 'back'} />;
    } else {
      const overdue = row.lateDays && row.lateDays > 0 ? late(row.lateDays) : null;
      sentence += overdue ?? `due ${sentenceDate(row.due)}`;
      back = (
        <Text className={`${pencil} ${overdue ? 'text-danger' : 'text-pencil'} ${stacked ? 'pr-1.5' : ''}`}>
          {overdue ?? `due ${shortDate(row.due)}`}
        </Text>
      );
    }
  }

  return (
    <Box
      accessible
      accessibilityLabel={sentence}
      className="min-h-11 justify-center border-t border-line py-2">
      <Box aria-hidden className={`gap-2 ${stacked ? 'flex-col' : 'flex-row items-center'}`}>
        <Text className={`type-card-name ${pencilled ? 'text-pencil' : ''} ${stacked ? '' : 'flex-1'}`}>{name}</Text>
        {pencilled ? (
          <Box style={stacked ? undefined : { width: (OUT_WIDTH + BACK_WIDTH) * fontScale + 8 }}>{back}</Box>
        ) : (
          <Box className={`gap-2 ${stacked ? 'flex-row flex-wrap items-center' : 'flex-row'}`}>
            <Box className="flex-row items-center gap-2">
              {stacked ? <Text className="type-secondary text-sub">Out</Text> : null}
              <Box style={outWidth}>{out}</Box>
            </Box>
            <Box className="flex-row items-center gap-2">
              {stacked && row.type !== 'current' ? <Text className="type-secondary text-sub">Back</Text> : null}
              <Box style={backWidth}>{back}</Box>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}

export function CheckoutCard({ book, rows, limit, landing, compact }: Props) {
  const { fontScale } = useWindowDimensions();
  const loans = rows.filter(isLoan);
  const shown = limit ? loans.slice(-limit) : loans;
  const pencilled = rows.filter((row) => row.type === 'handover' || row.type === 'request');
  const waiting = rows.find((row) => row.type === 'waiting');

  return (
    <Box className="rounded-xl border border-sand-dark bg-surface px-4">
      {compact ? null : (
        <>
          <Box className="pb-2.5 pt-[26px]">
            <Box aria-hidden className="absolute top-[9px] h-3 w-3 self-center rounded-full border border-sand-dark bg-sand" />
            <Box className="flex-row items-start justify-between gap-3">
              <Box className="shrink">
                <Text accessibilityRole="header" className="type-h3">
                  {book.title}
                </Text>
                <Text className="type-secondary text-sub">{book.author}</Text>
              </Box>
              <Text className="type-secondary font-semibold! text-rust">{`No. ${book.number}`}</Text>
            </Box>
          </Box>
          <Box aria-hidden className="h-[3px] border-y border-terracotta" />
        </>
      )}
      {fontScale < LARGE_TEXT ? (
        <Box aria-hidden className="min-h-8 flex-row items-center gap-2">
          <Text className="type-secondary flex-1 text-sub">Reader</Text>
          <Text className="type-secondary text-sub" style={{ width: OUT_WIDTH * fontScale }}>
            Out
          </Text>
          <Text className="type-secondary text-sub" style={{ width: BACK_WIDTH * fontScale }}>
            Back
          </Text>
        </Box>
      ) : null}
      {shown.map((row, index) => (
        <EntryRow key={row.loanId} row={row} landing={index === shown.length - 1 ? landing : undefined} />
      ))}
      {pencilled.map((row, index) => (
        <EntryRow key={index} row={row} />
      ))}
      {loans.length === 0 && pencilled.length === 0 ? (
        <Box className="border-t border-line py-3">
          <Text className={`${pencil} text-pencil`}>Nobody has borrowed this one yet. Someone has to be first.</Text>
        </Box>
      ) : null}
      {waiting ? (
        <Box className="min-h-11 flex-row flex-wrap content-center items-center justify-between gap-x-3 border-t border-line">
          <Text className={`${pencil} pr-1.5 text-pencil`}>{`${waiting.count || 'No one'} on the waiting list`}</Text>
          {waiting.onAsk ? <TextLink label={`Ask ${waiting.lender}`} onPress={waiting.onAsk} /> : null}
        </Box>
      ) : null}
    </Box>
  );
}
