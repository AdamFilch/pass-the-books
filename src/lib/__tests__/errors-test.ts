import { toFailure } from '@/lib/errors';

const refused = (message: string, facts?: object | string) =>
  toFailure({
    code: 'P0001',
    message,
    details: typeof facts === 'object' ? JSON.stringify(facts) : (facts ?? null),
  });

const general = 'That did not work. Try again.';
const answered = 'This has already been answered.';

test.each([
  ['already_decided', { name: 'Priya', by: 'June' }, 'June already let Priya in.'],
  ['loan_closed', { by: 'June' }, 'June already closed this loan.'],
  ['loan_closed', undefined, answered],
  ['request_closed', undefined, answered],
  ['extension_closed', undefined, answered],
  ['transfer_closed', undefined, answered],
  ['offer_closed', undefined, answered],
  ['book_on_loan', { by: 'Theo' }, 'Theo already lent this book.'],
  ['book_on_loan', { club: true }, 'You can change the keeper once it is back.'],
  ['book_gone', undefined, 'This book left the shelf.'],
  ['not_found', undefined, 'This book left the shelf.'],
  ['book_moving', undefined, 'Moving to a new keeper.'],
  ['borrow_limit', { limit: 3 }, 'You already hold 3 books.'],
  ['borrow_limit', { limit: 1 }, 'You already hold 1 book.'],
  ['borrow_limit', { name: 'Omar', limit: 3 }, 'Omar already holds 3 books. They need to return one first.'],
  ['whatsapp_required', undefined, null],
  ['keeper_has_no_number', { name: 'Theo' }, 'Theo needs to add a WhatsApp number first.'],
  ['lender_paused', { name: 'Theo' }, 'Theo cannot do this right now.'],
  ['member_unavailable', { name: 'Theo' }, 'Theo cannot do this right now.'],
  ['club_full', undefined, 'The club is full'],
  ['library_full', undefined, 'The library is full'],
  ['slots_full', { limit: 3 }, 'All 3 admin slots are used.'],
  ['username_taken', undefined, 'Someone already uses this username.'],
  ['username_invalid', undefined, 'Use 3 to 20 letters, numbers or underscores.'],
  ['number_invalid', undefined, 'Enter a full number with the country code.'],
  ['not_admin', undefined, 'You are no longer an admin.'],
  ['not_a_member', undefined, null],
  ['owner_cannot_leave', undefined, null],
  ['open_loans', undefined, null],
  ['keeps_club_book', undefined, null],
  ['code_unknown', undefined, 'No club has this code. Check it with the person who sent it.'],
  ['in_a_club', undefined, null],
  ['already_asked', undefined, 'This club did not approve your last request.'],
  ['meetup_in_past', undefined, 'Pick a later time.'],
  ['meetup_gone', undefined, 'This is no longer available.'],
])('%s %j', (code, facts, text) => {
  expect(refused(code, facts)).toEqual({ code, text });
});

test.each([
  'already_decided',
  'book_on_loan',
  'borrow_limit',
  'keeper_has_no_number',
  'lender_paused',
  'member_unavailable',
  'slots_full',
])('%s without usable facts gives the general text', (code) => {
  for (const facts of [undefined, '', 'not json', 'null', '7', {}, { name: '', by: 5, limit: '3' }]) {
    expect(refused(code, facts)).toEqual({ code, text: general });
  }
});

test('a broken name never becomes "You"', () => {
  expect(refused('borrow_limit', { name: null, limit: 3 }).text).toBe(general);
});

test.each([
  { message: 'TypeError: Network request failed', code: '' },
  { message: 'Error: fetch failed: Could not connect to the server.', code: '' },
  new Error('fetch failed: The Internet connection appears to be offline.'),
])('no network is offline: %s', (error) => {
  expect(toFailure(error)).toEqual({
    code: 'offline',
    text: 'You are offline. Try again when you are back.',
  });
});

test.each([
  { code: 'P0001', message: 'own_book' },
  { code: 'P0001', message: 'constructor' },
  { code: '42501', message: 'permission denied for table clubs' },
  { code: '23505', message: 'fetch failed' },
  new Error('boom'),
  'boom',
  null,
  undefined,
])('anything else is general: %j', (error) => {
  expect(toFailure(error)).toEqual({ code: 'general', text: general });
});
