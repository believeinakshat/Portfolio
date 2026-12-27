import { useEffect, useRef, useState } from 'react';
import { DiceFive, MagnifyingGlass } from '@phosphor-icons/react';
import { dotField, type Shape as Places } from './dotField';

/** One entry for each game, best seller first. scripts/games-data.py makes it from the original project's data. */
type Games = { half: number; years: number[]; genres: number[]; copies: number[]; japan: number[]; nintendo: number[]; names: string[] };
type Label = { x: number; y: number; text: string; strong?: boolean };
type Shape = Places & { labels: Label[] };

const GENRES = ['Action', 'Sports', 'Shooter', 'Role-play', 'Platform', 'Misc', 'Racing', 'Fighting', 'Simulation', 'Puzzle', 'Adventure', 'Strategy'];
const FIRST = 1995; // older games share one column
const LAST = 2015; // the data thins out after this
const TURN = Math.PI * (3 - Math.sqrt(5)); // the angle that packs dots like sunflower seeds

/** An empty shape. Dots it never places stay off the edge. */
const blank = (count: number, gap: number, tall: number): Shape => ({ x: new Float32Array(count).fill(-50), y: new Float32Array(count).fill(tall / 2), gap, globes: [], labels: [] });

/** Every dot around a globe, with the lit ones together in one patch. */
const onGlobe = (chosen: (games: Games, dot: number) => boolean) => (games: Games, wide: number, tall: number) => {
  const count = games.years.length;
  const size = Math.min(wide, tall) / 2 / 1.16; // leaves room for the halo
  const shape = blank(count, size * Math.sqrt((4 * Math.PI) / count) * 0.72, tall);
  const dots = games.years.map((_, dot) => dot);
  const points = new Float32Array(count * 3);
  [...dots.filter((dot) => chosen(games, dot)), ...dots.filter((dot) => !chosen(games, dot))].forEach((dot, i) => {
    const front = 1 - (2 * (i + 0.5)) / count;
    const side = Math.sqrt(1 - front * front);
    points.set([side * Math.cos(i * TURN), side * Math.sin(i * TURN), front], dot * 3);
  });
  shape.points = points;
  shape.globes = [{ x: wide / 2, y: tall / 2, size }];
  return shape;
};

function byYear(games: Games, wide: number, tall: number) {
  const columns: number[][] = Array.from({ length: LAST - FIRST + 2 }, () => []);
  games.years.forEach((year, dot) => { if (year && year <= LAST) columns[Math.max(0, year - FIRST + 1)].push(dot); });
  const step = (wide - 20) / columns.length;
  const most = Math.max(...columns.map((column) => column.length));
  const across = Math.max(3, Math.ceil((step - 2) / Math.sqrt(((step - 2) * (tall - 64)) / most)));
  const gap = (step - 2) / across;
  const shape = blank(games.years.length, gap, tall);
  columns.forEach((column, c) => {
    column.forEach((dot, i) => {
      shape.x[dot] = 10 + c * step + (i % across) * gap + gap / 2;
      shape.y[dot] = tall - 34 - Math.floor(i / across) * gap;
    });
    const year = FIRST + c - 1;
    if (c === 0 || year === 2000 || year === 2008 || year === LAST) shape.labels.push({ x: Math.max(24, Math.min(wide - 20, 10 + (c + 0.5) * step)), y: tall - 18, text: c ? String(year) : 'Older', strong: year === 2008 });
  });
  return shape;
}

/** A small globe for each genre. More games make a bigger globe, and the lit share of its face is the share that made it. */
const byGenre = (chosen: (games: Games, dot: number) => boolean) => (games: Games, wide: number, tall: number) => {
  const narrow = wide < 290; // the share goes under the name
  const across = wide < 420 ? 3 : wide > 700 ? 6 : 4;
  const name = narrow ? 38 : 24; // room for the name
  const down = GENRES.length / across;
  const cell = { wide: wide / across, tall: tall / down };
  const piles: number[][] = GENRES.map(() => []);
  games.genres.forEach((genre, dot) => piles[genre].push(dot));
  const most = Math.max(...piles.map((dots) => dots.length));
  const gap = Math.min(cell.wide / 2 - 5, (cell.tall - name - 14) / 2) / (0.565 * Math.sqrt(most));
  const shape = blank(games.genres.length, gap, tall);
  const points = new Float32Array(games.genres.length * 3);
  shape.points = points;
  shape.on = Uint8Array.from(games.genres);
  piles.forEach((dots, genre) => {
    const x = (genre % across + 0.5) * cell.wide;
    const top = Math.floor(genre / across) * cell.tall;
    const picked = dots.filter((dot) => chosen(games, dot));
    [...picked, ...dots.filter((dot) => !chosen(games, dot))].forEach((dot, i) => {
      const away = 0.985 * Math.sqrt((i + 0.5) / dots.length); // evenly spread, seen from the front
      points.set([away * Math.cos(i * TURN), away * Math.sin(i * TURN), Math.sqrt(1 - away * away)], dot * 3);
    });
    shape.globes.push({ x, y: top + (cell.tall - name) / 2 + 2, size: gap * 0.565 * Math.sqrt(dots.length) });
    shape.labels.push({ x, y: top + cell.tall - (narrow ? 20 : 14), text: `${GENRES[genre]}${narrow ? '\n' : ' '}${Math.round((picked.length / dots.length) * 100)}%` });
  });
  return shape;
};

const million = (games: Games, dot: number) => games.copies[dot] >= 100;
const best = (games: Games, dot: number) => dot < games.half;
const nintendo = (games: Games, dot: number) => games.nintendo[dot] === 1;
const japanese = (games: Games, dot: number) => games.japan[dot] === 1;

/** Each story: what it says, which dots light up and where every dot goes. */
const stories: { name: string; say: string; more: string; facts: [label: string, number: string][]; lit: (games: Games, dot: number) => boolean; place: (games: Games, wide: number, tall: number) => Shape }[] = [
  { name: 'Hits', say: '1,101 games sold half of everything.', more: 'They’re the glowing patch. The other 15,497 shared the rest.', facts: [['Of all games', '6.6%'], ['Of all copies', '50%'], ['Top seller', '82.7M']], lit: best, place: onGlobe(best) },
  { name: 'Boom', say: '2008 was the big one.', more: '1,428 games came out, almost four a day, and 679 million copies were sold.', facts: [['New games', '1,428'], ['Copies in 2008', '679M'], ['And in 2015', '264M']], lit: (games: Games, dot: number) => games.years[dot] === 2008, place: byYear },
  { name: 'Odds', say: 'Only 1 game in 8 sold a million.', more: 'Platform games had the best chance. Adventure games, about 1 in 30.', facts: [['Platform', '22%'], ['Shooter', '19%'], ['Adventure', '3%']], lit: million, place: byGenre(million) },
  { name: 'Japan', say: 'Japan plays its own game.', more: 'Lit dots sold best in Japan. Role-play was 27% of what it bought, and under 8% everywhere else.', facts: [['Role-play', '27%'], ['Shooters', '3%'], ['Shooters elsewhere', '13%']], lit: japanese, place: byGenre(japanese) },
  { name: 'Nintendo', say: '1 game in 24. 1 copy in 5.', more: 'Nintendo put out 703 of these games, and they sold 20% of all copies.', facts: [['Of all games', '4%'], ['Of all copies', '20%'], ['Top seller', '82.7M']], lit: nintendo, place: onGlobe(nintendo) },
];

const copiesOf = (tens: number) => `${(tens / 100).toFixed(1)} million copies`; // hits all sold over a million

/** The dots and their stories. On its own page there is room for one more story and a search. */
export default function SalesChart({ page = false }: { page?: boolean }) {
  const [games, setGames] = useState<Games | null>(null);
  const [failed, setFailed] = useState(false);
  const [chosen, setChosen] = useState(0);
  const [back, setBack] = useState(false); // the glass button is sliding left
  const [size, setSize] = useState({ wide: 0, tall: 0 });
  const [search, setSearch] = useState('');
  const [lost, setLost] = useState(false); // the search found nothing
  const [labels, setLabels] = useState<Label[]>([]);
  const [picked, setPicked] = useState(-1);
  const canvas = useRef<HTMLCanvasElement>(null);
  const field = useRef<ReturnType<typeof dotField> | null>(null);
  const face = useRef(true); // turn the globe to the next game picked
  const hand = useRef<{ x: number; y: number; when: number; far: number } | null>(null); // a drag, while it lasts

  useEffect(() => {
    fetch('/games.json').then((answer) => (answer.ok ? answer.json() : Promise.reject())).then(setGames).catch(() => setFailed(true));
  }, []);

  useEffect(() => {
    const element = canvas.current!;
    const resized = new ResizeObserver(() => setSize({ wide: element.clientWidth, tall: element.clientHeight }));
    resized.observe(element);
    return () => resized.disconnect();
  }, []);

  useEffect(() => {
    if (!games) return;
    const made = dotField(canvas.current!, games.years.length);
    field.current = made;
    const hello = setTimeout(() => setPicked((now) => (now < 0 ? 0 : now)), 1500); // the best seller opens by itself
    const seen = new IntersectionObserver(([entry]) => made.watch(entry.isIntersecting));
    seen.observe(canvas.current!);
    return () => { clearTimeout(hello); seen.disconnect(); made.stop(); };
  }, [games]);

  // Fly every dot to its place in the chosen story.
  useEffect(() => {
    const { wide, tall } = size;
    if (!games || !wide) return;
    const shape = stories[chosen].place(games, wide, tall);
    setLabels(shape.labels);
    field.current!.show(shape, games.years.flatMap((_, dot) => (stories[chosen].lit(games, dot) ? [dot] : [])), wide, tall);
  }, [games, size, chosen]);

  useEffect(() => {
    if (!games || picked < 0) return;
    field.current!.pick(picked, face.current);
    face.current = true;
  }, [games, picked]);

  /** Names the hit under the pointer. The quieter games stay quiet. */
  const touch = (event: React.PointerEvent) => {
    if (!games) return;
    const box = canvas.current!.getBoundingClientRect();
    const dot = field.current?.near({ x: event.clientX - box.left, y: event.clientY - box.top }, games.half) ?? -1;
    if (dot < 0 || dot === picked) return;
    face.current = false; // it is already in front of you
    setPicked(dot);
  };
  const press = (event: React.PointerEvent) => {
    hand.current = { x: event.clientX, y: event.clientY, when: event.timeStamp, far: 0 };
    event.currentTarget.setPointerCapture(event.pointerId);
    touch(event);
  };
  const move = (event: React.PointerEvent) => {
    const from = hand.current;
    const box = canvas.current!.getBoundingClientRect();
    field.current?.point({ x: event.clientX - box.left, y: event.clientY - box.top });
    if (!from) { touch(event); return; }
    const across = event.clientX - from.x;
    const down = event.clientY - from.y;
    const far = from.far + Math.hypot(across, down);
    hand.current = { x: event.clientX, y: event.clientY, when: event.timeStamp, far };
    if (far > 4) field.current?.drag(across, down, (event.timeStamp - from.when) / 1000);
  };
  const letGo = (event: React.PointerEvent) => {
    hand.current = null;
    field.current?.letGo();
    if (event.pointerType !== 'mouse') field.current?.point(null);
  };

  const surprise = () => {
    if (!games) return;
    const hits = games.names.flatMap((_, dot) => (stories[chosen].lit(games, dot) && dot !== picked ? [dot] : []));
    setPicked(hits[Math.floor(Math.random() * hits.length)]);
  };

  const choose = (story: number) => {
    setBack(story < chosen);
    setChosen(story);
  };

  /** Opens the best seller whose name holds the words. */
  const find = (words: string) => {
    if (!games || !words.trim()) return;
    const dot = games.names.findIndex((name) => name.toLowerCase().includes(words.trim().toLowerCase()));
    setLost(dot < 0);
    if (dot >= 0) setPicked(dot);
  };

  const told = page ? stories : stories.slice(0, 4);
  const { say, more, facts } = stories[chosen];
  const single = chosen === 0 || chosen === 4; // one big globe

  return (
    <div className="demo sales">
      <div className="pane">
        <div className={back ? 'stories back' : 'stories'} role="group" aria-label="Story" style={{ '--at': chosen, '--of': told.length } as React.CSSProperties}>
          <i aria-hidden="true" />
          {told.map((story, i) => <button key={story.name} aria-pressed={i === chosen} onClick={() => choose(i)}>{story.name}</button>)}
        </div>
        <ul key={chosen} className="facts">{facts.map(([label, number]) => <li key={label}>{label} <strong>{number}</strong></li>)}</ul>
        <div className="dots">
          <canvas ref={canvas} role="img" aria-label={`16,598 dots, one for each game. ${say} ${more}`} onPointerMove={move} onPointerDown={press} onPointerUp={letGo} onPointerCancel={letGo} onPointerLeave={() => field.current?.point(null)} />
          <ul key={chosen} className="names">
            {labels.map(({ x, y, text, strong }) => <li key={text} className={strong ? 'strong' : undefined} style={{ left: x, top: y }}>{text}</li>)}
          </ul>
          {failed && <p className="lost">The games didn’t load. Refresh the page to try again.</p>}
        </div>
        <p className="found" role="status">{games && picked >= 0 && <><strong>{games.names[picked]}</strong> {copiesOf(games.copies[picked])}{games.years[picked] ? `, ${games.years[picked]}` : ''}</>}{picked < 0 && 'Move over the dots to meet the games.'}</p>
        <div className="said" aria-live="polite"><p className="ask">{say}</p><p>{more}</p></div>
        <div className="row tools">
          {page && (
            <form className="find" role="search" onSubmit={(event) => { event.preventDefault(); find(search); }}>
              <input value={search} onChange={(event) => { setSearch(event.target.value); setLost(false); if (games?.names.includes(event.target.value)) find(event.target.value); }} list="game-names" placeholder="Find a hit game" aria-label="Find a hit game" />
              <datalist id="game-names">{search.trim().length > 1 && games?.names.filter((name) => name.toLowerCase().includes(search.trim().toLowerCase())).slice(0, 8).map((name) => <option key={name} value={name} />)}</datalist>
              <button className="surprise" aria-label="Find"><MagnifyingGlass size={20} weight="bold" aria-hidden="true" /></button>
            </form>
          )}
          <button className="surprise" onClick={surprise}><DiceFive size={20} weight="duotone" aria-hidden="true" />Surprise me</button>
        </div>
        {page && <p className="note" role="status">{lost && 'Not one of the 1,101 hits. Try another.'}</p>}
        <p className="note">Every dot on {single ? 'the globe' : 'the chart'} is a real game{single && ', and you can spin it'}. The 1,101 hits will tell you their names. Worldwide sales up to 2016. A game on two consoles counts twice.</p>
      </div>
    </div>
  );
}
