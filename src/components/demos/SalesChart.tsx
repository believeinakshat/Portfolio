import { useState } from 'react';

type Bar = [name: string, copies: number];
const years = [331.5, 395.5, 357.8, 419.3, 459.9, 521.0, 611.1, 678.9, 667.3, 600.4, 516.0, 363.5, 368.1, 337.0, 264.4];

/** Copies sold, in millions, added up from data.csv in the original repo. Games without a year are left out of the first chart. */
const views: { name: string; ask: string; answer: string; bars: Bar[] }[] = [
  { name: 'Trend', ask: 'When did sales peak?', answer: '2008, with 679 million copies.', bars: years.map((copies, i) => [String(2001 + i), copies]) },
  { name: 'Region', ask: 'Where did games sell best?', answer: 'North America, with almost half of all copies.', bars: [['North America', 4393], ['Europe', 2434.1], ['Japan', 1291], ['Elsewhere', 797.8]] },
  { name: 'Genre', ask: 'What did people buy most?', answer: 'Action, with 1 in every 5 copies.', bars: [['Action', 1751.2], ['Sports', 1330.9], ['Shooter', 1037.4], ['Role-play', 927.4], ['Platform', 831.4]] },
];
const inWords = (copies: number) => Math.round(copies).toLocaleString('en');

export default function SalesChart() {
  const [chosen, setChosen] = useState(0);
  const { name, ask, answer, bars } = views[chosen];
  const top = Math.max(...bars.map(([, copies]) => copies));
  const many = bars.length > 8; // too many to name each one, so show the ends and the highest

  return (
    <div className="demo">
      <div aria-live="polite"><p className="ask">{ask}</p><p>{answer}</p></div>
      <ol key={name} className="bars" aria-label={`${name}, millions of copies`}>
        {bars.map(([label, copies], i) => {
          const named = !many || i === 0 || i === bars.length - 1 || copies === top;
          return (
            <li key={label} title={`${label}: ${inWords(copies)} million`}>
              <span className={many && copies !== top ? 'unseen' : undefined}>{inWords(copies)}</span>
              <i style={{ height: `${(copies / top) * 150}px`, animationDelay: `${i * 0.03}s` }} />
              <span className={named ? undefined : 'unseen'}>{label}</span>
            </li>
          );
        })}
      </ol>
      <div className="row" role="group" aria-label="Question">
        {views.map((view, i) => <button key={view.name} aria-pressed={i === chosen} onClick={() => setChosen(i)}>{view.name}</button>)}
      </div>
      <p className="note">Millions of copies, from the project's own data on 16,598 games.</p>
    </div>
  );
}
