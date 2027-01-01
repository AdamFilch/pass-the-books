import { Redirect } from 'expo-router';
import { useRef, useState } from 'react';
import { Pressable, type View } from 'react-native';

import { Avatar } from '@/components/avatar';
import { BookRow } from '@/components/book-row';
import { Button, type ButtonProps } from '@/components/button';
import { CheckoutCard, type CardRow } from '@/components/checkout-card';
import { Cover, type CoverBook } from '@/components/cover';
import { Dock } from '@/components/dock';
import { EmptyState } from '@/components/empty-state';
import { Field } from '@/components/field';
import { IconButton } from '@/components/icon-button';
import { LibraryCard } from '@/components/library-card';
import { ListGroup } from '@/components/list-group';
import { ListRow } from '@/components/list-row';
import { Block, Loading } from '@/components/loading';
import { NavHeader } from '@/components/nav-header';
import { Note } from '@/components/note';
import { Pill } from '@/components/pill';
import { RootHeader } from '@/components/root-header';
import { Segmented } from '@/components/segmented';
import { Shelf } from '@/components/shelf';
import { ShelfSpot } from '@/components/shelf-spot';
import { Sheet } from '@/components/sheet';
import { Stamp } from '@/components/stamp';
import { Stars } from '@/components/stars';
import { TextLink } from '@/components/text-link';
import { useShowToast } from '@/components/toast';
import { Box } from '@/components/ui/box';
import { Switch } from '@/components/ui/switch';
import { Text } from '@/components/ui/text';

const variants: NonNullable<ButtonProps['variant']>[] = ['primary', 'outline', 'danger-outline', 'danger', 'warm', 'tint'];

const genres = [
  'Fiction',
  'Fantasy and Sci-Fi',
  'Mystery and Thriller',
  'Romance',
  'Biography',
  'History',
  'Self-Help',
  'Business',
  'Children and Young Adult',
  'Comics',
  'Religion',
  'Other',
].map((name) => ({ value: name, label: name }));

const book = (id: string, title: string, author: string, cloth: number, cover_url: string | null = null): CoverBook => ({
  id,
  title,
  author,
  cloth,
  cover_url,
});

const circe = book('circe', 'Circe', 'Madeline Miller', 0, 'https://covers.openlibrary.org/b/isbn/9780316556347-M.jpg');
const alchemist = book('alchemist', 'The Alchemist', 'Paulo Coelho', 1);
const light = book('light', 'All the Light We Cannot See', 'Anthony Doerr', 2);
const broken = book('broken', 'Americanah', 'Chimamanda Ngozi Adichie', 3, 'https://covers.openlibrary.org/b/id/0-M.jpg?default=false');

const members = ['Mira', 'Theo', 'Ana', 'Sam', 'Leo', 'June', 'Omar', 'Nadia'];

function Books({ toast }: { toast: (text: string) => void }) {
  const open = (title: string) => () => toast(title);

  return (
    <>
      <Section title="Cover">
        <Box className="flex-row items-end gap-3.5">
          <Cover book={circe} width={104} />
          <Cover book={broken} width={104} />
          <Cover book={circe} width={104} onLoan />
        </Box>
        <Box className="flex-row items-end gap-3.5">
          <Cover book={alchemist} width={104} />
          <Cover book={light} width={104} onLoan />
          <Cover book={light} width={44} even />
        </Box>
      </Section>

      <Section title="Shelf and ShelfSpot">
        <Box>
          <Shelf>
            <ShelfSpot book={circe} cue="Back 2 Jan" onLoan onPress={open('Circe')} />
            <ShelfSpot book={alchemist} cue="@mira" onPress={open('The Alchemist')} />
            <ShelfSpot book={light} cue="PTS, @leo" club onPress={open('All the Light')} />
          </Shelf>
          <Shelf>
            <ShelfSpot book={alchemist} cue="From Ana" borrowed={{ status: 'late', label: '4 days late' }} onPress={open('Borrowed')} />
            <ShelfSpot book={broken} cue="@theo" glowing onPress={open('Americanah')} />
            <ShelfSpot book={light} cue="Free to lend" dimmed onPress={open('All the Light')} />
          </Shelf>
          <Shelf>
            <ShelfSpot book={circe} cue="2 asking" onPress={open('Circe')} />
          </Shelf>
        </Box>
      </Section>

      <Section title="BookRow">
        <ListGroup>
          <BookRow book={circe} subtitle="Madeline Miller" pill={{ status: 'available', label: 'Available' }} onPress={open('Circe')} />
          <BookRow book={light} subtitle="Shelf A, row 1, book 2, on loan" onPress={open('All the Light')} />
          <BookRow book={broken} subtitle="Chimamanda Ngozi Adichie" />
        </ListGroup>
      </Section>

      <Section title="LibraryCard">
        <LibraryCard club="Pass The Story" role="Member" name="Nadia Rahman" username="nadia" since="September" limit={3} out={[circe, alchemist]} />
        <LibraryCard club="Pass The Story" role="Admin" name="Mira Santos" username="mira" limit={10} out={[circe, alchemist, light, broken]} />
      </Section>

      <Section title="Avatar">
        <Box className="flex-row flex-wrap items-center gap-2">
          {members.map((name) => (
            <Avatar key={name} id={name} name={name} />
          ))}
          <Avatar id="Mira" name="Mira" size="xs" />
        </Box>
      </Section>
    </>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Box className="mb-8 gap-3">
      <Text accessibilityRole="header" className="type-h2">
        {title}
      </Text>
      {children}
    </Box>
  );
}

const circe = { title: 'Circe', author: 'Madeline Miller', number: 11 };

const loans: CardRow[] = [
  { type: 'past', loanId: 'ana', name: 'Ana', out: '2026-10-03', back: '2026-10-17' },
  { type: 'ended', loanId: 'sam', name: 'Sam', out: '2026-10-20', ending: 'lost' },
  { type: 'ended', loanId: 'june', name: 'June', out: '2026-10-24', ending: 'damaged' },
  { type: 'ended', loanId: 'gone', name: null, out: '2026-10-28', ending: 'closed' },
  { type: 'past', loanId: 'theo', name: 'Theo', out: '2026-11-02', back: '2026-11-14' },
];

function CheckoutSections({ toast }: { toast: (text: string) => void }) {
  const [landings, setLandings] = useState(0);
  const [rating, setRating] = useState(0);
  const ask = () => toast('Ask Mira');

  return (
    <>
      <Section title="Stamp">
        <Box className="flex-row flex-wrap gap-4">
          <Stamp kind="out" loanId="ana" date="2026-12-24" />
          <Stamp kind="back" loanId="ana" date="2027-01-07" />
          <Stamp kind="ended" loanId="sam" ending="lost" />
          <Stamp kind="ended" loanId="june" ending="damaged" />
          <Stamp kind="ended" loanId="gone" ending="closed" />
        </Box>
      </Section>

      <Section title="CheckoutCard">
        <Button label="Land the stamps again" variant="outline" onPress={() => setLandings(landings + 1)} />
        <CheckoutCard
          key={`out-${landings}`}
          compact
          limit={4}
          landing="out"
          book={circe}
          rows={[...loans, { type: 'current', loanId: 'omar', name: 'Omar', out: '2026-12-24', due: '2027-01-07' }]}
        />
        <CheckoutCard key={`back-${landings}`} compact limit={2} landing="back" book={circe} rows={loans} />
        <CheckoutCard book={circe} rows={[...loans, { type: 'waiting', count: 2, lender: 'Mira', onAsk: ask }]} />
        <CheckoutCard
          book={circe}
          rows={[
            { type: 'current', loanId: 'leo', name: 'Leo', out: '2026-12-10', due: '2027-01-02' },
            { type: 'current', loanId: 'omar', name: 'Omar', out: '2026-12-11', due: '2026-12-28', lateDays: 4 },
            { type: 'handover', name: 'Sam' },
            { type: 'request', name: 'Nadia', status: 'asked' },
            { type: 'request', name: 'Nadia', status: 'accepted' },
          ]}
        />
        <CheckoutCard book={circe} rows={[{ type: 'waiting', count: 0, lender: 'Mira', onAsk: ask }]} />
      </Section>

      <Section title="Stars">
        <Stars value={4.5} />
        <Stars value={rating} onChange={setRating} />
      </Section>
    </>
  );
}

function Gallery() {
  const toast = useShowToast();
  const openSheet = useRef<View>(null);
  const [header, setHeader] = useState<'nav' | 'root'>('nav');
  const [sheet, setSheet] = useState(false);
  const [loading, setLoading] = useState(false);
  const [presses, setPresses] = useState(0);
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [days, setDays] = useState('14');
  const [genre, setGenre] = useState('');
  const [kind, setKind] = useState<'borrowed' | 'own'>('borrowed');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [broken, setBroken] = useState(false);
  const [notify, setNotify] = useState(true);

  const content = (
    <>
      <Books toast={toast} />

      <Section title="Sheet and toast">
        <Button ref={openSheet} label="Open the sheet" onPress={() => setSheet(true)} />
        <Button label="Show a toast" variant="outline" onPress={() => toast('Request sent to Theo.')} />
      </Section>

      <Section title="Header">
        <Segmented
          label="Header"
          value={header}
          onChange={setHeader}
          options={[
            { value: 'nav', label: 'NavHeader' },
            { value: 'root', label: 'RootHeader' },
          ]}
        />
      </Section>

      <Section title="Button">
        {variants.map((variant) => (
          <Button key={variant} label={variant} variant={variant} />
        ))}
        <Button label="Small" size="sm" />
        <Button label="Small pill" size="sm" pill />
        <Button label="Pill" pill variant="outline" />
        <Button label="Disabled" disabled />
        <Button
          label="Load for three seconds"
          loading={loading}
          onPress={() => {
            setPresses((count) => count + 1);
            setLoading(true);
            setTimeout(() => setLoading(false), 3000);
          }}
        />
        <Text className="type-secondary text-sub">{`Pressed ${presses} times`}</Text>
      </Section>

      <Section title="TextLink">
        <TextLink label="See all" onPress={() => toast('See all')} />
      </Section>

      <Section title="IconButton">
        <Box className="flex-row gap-3">
          <IconButton icon="plus" label="Add a book" onPress={() => toast('Add a book')} />
          <IconButton icon="bell" label="Notifications" badge="dot" onPress={() => toast('Notifications')} />
          <IconButton icon="bell" label="Notifications" badge={3} onPress={() => toast('Notifications')} />
          <IconButton icon="more" label="Book options" onPress={() => toast('Book options')} />
        </Box>
      </Section>

      <Section title="Pill">
        <Box className="flex-row flex-wrap gap-2">
          <Pill status="available" label="Available" />
          <Pill status="loan" label="On loan" />
          <Pill status="late" label="4 days late" />
          <Pill status="club" label="PTS book" />
        </Box>
      </Section>

      <Section title="Field">
        <Field label="Title" value={title} onChange={setTitle} placeholder="As it is on the cover" hint="Up to 120 letters." error={broken ? 'Add the title.' : undefined} />
        <Button label={broken ? 'Clear the error' : 'Show the error'} variant="outline" size="sm" onPress={() => setBroken(!broken)} />
        <Field label="Note" type="multiline" value={note} onChange={setNote} placeholder="What should everyone know?" />
        <Field label="Loan days" type="number" value={days} onChange={setDays} hint="From 7 to 60." />
        <Field
          label="Genre"
          type="select"
          value={genre}
          onChange={setGenre}
          placeholder="Choose a genre"
          options={genres}
        />
        <Field label="Date" type="date" value={date} onChange={setDate} />
        <Field label="Time" type="time" value={time} onChange={setTime} />
      </Section>

      <Section title="Segmented">
        <Segmented
          label="Kind"
          value={kind}
          onChange={setKind}
          options={[
            { value: 'borrowed', label: 'Borrowed 2' },
            { value: 'own', label: 'My books 5' },
          ]}
        />
        <Segmented
          label="New date"
          value={days}
          onChange={setDays}
          options={[
            { value: '7', label: '1 Jan' },
            { value: '14', label: '8 Jan' },
            { value: '21', label: '15 Jan' },
          ]}
        />
      </Section>

      <Section title="ListGroup and ListRow">
        <ListGroup>
          <ListRow title="Edit profile" chevron onPress={() => toast('Edit profile')} />
          <ListRow title="Mira Santos" subtitle="@mira" trailing="Owner" />
          <ListRow title="Leo Park" subtitle="@leo" trailing={<Pill status="late" label="Paused" />} chevron onPress={() => toast('Leo Park')} />
          <ListRow title="Cancel meetup" danger onPress={() => toast('Cancel meetup')} />
        </ListGroup>
      </Section>

      <Section title="Switch">
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: notify }}
          onPress={() => setNotify(!notify)}
          className="min-h-11 flex-row items-center justify-between gap-3">
          <Text className="type-body shrink">Push notifications</Text>
          <Switch value={notify} onValueChange={setNotify} />
        </Pressable>
      </Section>

      <Section title="Note">
        <Note text="Nobody has asked for this one yet." />
        <Note text="Marked as lost." bad />
      </Section>

      <Section title="EmptyState">
        <EmptyState title="All quiet on the shelf" text="Handovers, requests and due dates show up here." />
        <EmptyState title="You are offline" text="Your books will be here when you are back." actionLabel="Try again" onAction={() => toast('Trying again')} />
      </Section>

      <Section title="Loading">
        <Loading status="Straightening the shelves">
          <Box className="flex-row gap-3.5">
            <Block className="aspect-[2/3] flex-1" />
            <Block className="aspect-[2/3] flex-1" />
            <Block className="aspect-[2/3] flex-1" />
          </Box>
          <Block className="h-[52px]" />
        </Loading>
      </Section>

      <CheckoutSections toast={toast} />
    </>
  );

  return (
    <Box className="flex-1 bg-canvas">
      {header === 'nav' ? (
        <NavHeader title="Gallery" action={<IconButton icon="more" label="Gallery options" onPress={() => toast('Options')} />}>
          {content}
        </NavHeader>
      ) : (
        <RootHeader title="Gallery" action={<IconButton icon="plus" label="Add" onPress={() => toast('Add')} />}>
          {content}
        </RootHeader>
      )}
      <Dock>
        <Button label="Yes, I have it" onPress={() => toast('Yes, I have it')} />
        <Button label="Not yet" variant="outline" onPress={() => toast('Not yet')} />
      </Dock>
      <Sheet
        isOpen={sheet}
        onClose={() => setSheet(false)}
        title="Ask for more time"
        text="It is due Friday 1 January. Theo can say yes or no."
        returnFocusRef={openSheet}>
        <Note text="The book stays with you until Theo answers." />
        <Button label="Ask for 8 Jan" onPress={() => setSheet(false)} />
      </Sheet>
    </Box>
  );
}

export default function GalleryScreen() {
  return __DEV__ ? <Gallery /> : <Redirect href="/" />;
}
