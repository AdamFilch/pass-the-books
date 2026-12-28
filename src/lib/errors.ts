export type Failure = { code: string; text: string | null };

type Facts = { name?: unknown; by?: unknown; limit?: unknown; club?: unknown };

const GENERAL = 'That did not work. Try again.';
const OFFLINE = 'You are offline. Try again when you are back.';
const ANSWERED = 'This has already been answered.';
const GONE = 'This book left the shelf.';

const isName = (value: unknown): value is string => typeof value === 'string' && value.trim() !== '';
const isCount = (value: unknown): value is number => Number.isInteger(value) && (value as number) > 0;
const books = (count: number) => `${count} ${count === 1 ? 'book' : 'books'}`;

const cannotDoThis = ({ name }: Facts) => (isName(name) ? `${name} cannot do this right now.` : GENERAL);

const texts: Record<string, string | null | ((facts: Facts) => string)> = {
  already_decided: ({ name, by }) =>
    isName(name) && isName(by) ? `${by} already let ${name} in.` : GENERAL,
  loan_closed: ({ by }) => (isName(by) ? `${by} already closed this loan.` : ANSWERED),
  request_closed: ANSWERED,
  extension_closed: ANSWERED,
  transfer_closed: ANSWERED,
  offer_closed: ANSWERED,
  book_on_loan: ({ by, club }) => {
    if (club === true) return 'You can change the keeper once it is back.';
    return isName(by) ? `${by} already lent this book.` : GENERAL;
  },
  book_gone: GONE,
  not_found: GONE,
  book_moving: 'Moving to a new keeper.',
  borrow_limit: ({ name, limit }) => {
    if (!isCount(limit)) return GENERAL;
    if (name === undefined) return `You already hold ${books(limit)}.`;
    if (!isName(name)) return GENERAL;
    return `${name} already holds ${books(limit)}. They need to return one first.`;
  },
  whatsapp_required: null,
  keeper_has_no_number: ({ name }) =>
    isName(name) ? `${name} needs to add a WhatsApp number first.` : GENERAL,
  lender_paused: cannotDoThis,
  member_unavailable: cannotDoThis,
  club_full: 'The club is full',
  library_full: 'The library is full',
  slots_full: ({ limit }) => (isCount(limit) ? `All ${limit} admin slots are used.` : GENERAL),
  username_taken: 'Someone already uses this username.',
  username_invalid: 'Use 3 to 20 letters, numbers or underscores.',
  number_invalid: 'Enter a full number with the country code.',
  not_admin: 'You are no longer an admin.',
  not_a_member: null,
  owner_cannot_leave: null,
  open_loans: null,
  keeps_club_book: null,
  code_unknown: 'No club has this code. Check it with the person who sent it.',
  in_a_club: null,
  already_asked: 'This club did not approve your last request.',
  meetup_in_past: 'Pick a later time.',
  meetup_gone: 'This is no longer available.',
};

function readFacts(detail: unknown): Facts {
  if (typeof detail !== 'string') return {};
  try {
    const parsed: unknown = JSON.parse(detail);
    return typeof parsed === 'object' && parsed !== null ? parsed : {};
  } catch {
    return {};
  }
}

export function toFailure(error: unknown): Failure {
  const { code, message, details } = (error ?? {}) as Record<string, unknown>;

  if (typeof message === 'string') {
    if (code === 'P0001' && Object.hasOwn(texts, message)) {
      const text = texts[message];
      return { code: message, text: typeof text === 'function' ? text(readFacts(details)) : text };
    }
    if (!code && /fetch failed|network request failed|failed to fetch/i.test(message)) {
      return { code: 'offline', text: OFFLINE };
    }
  }

  return { code: 'general', text: GENERAL };
}
