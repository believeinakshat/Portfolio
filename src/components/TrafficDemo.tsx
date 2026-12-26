import { useEffect, useState } from 'react';

const SIZE = 60;

type Phase = 'arriving' | 'done';

const sample = (attacks: number) => {
  const cells = Array.from({ length: SIZE }, (_, i) => i < attacks);
  for (let i = cells.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }
  return cells;
};

export default function TrafficDemo() {
  const [cells, setCells] = useState(() => sample(4));
  const [phase, setPhase] = useState<Phase>('done');
  const flagged = cells.filter(Boolean).length;

  useEffect(() => {
    if (phase === 'done') return;
    const timer = setTimeout(() => setPhase('done'), 900);
    return () => clearTimeout(timer);
  }, [phase, cells]);

  const send = (attacks: number) => {
    setCells(sample(attacks));
    setPhase('arriving');
  };

  return (
    <div className="demo">
      <div className={`traffic ${phase}`} aria-hidden="true">
        {cells.map((attack, i) => <i key={i} className={attack ? 'attack' : ''} style={{ transitionDelay: `${(i % 15) * 25}ms` }} />)}
      </div>
      <p className="result" aria-live="polite">
        {phase === 'arriving' ? `Checking ${SIZE} connections` : `${SIZE} connections checked, ${flagged} flagged and blocked`}
      </p>
      <div className="row">
        <button onClick={() => send(2 + Math.floor(Math.random() * 4))}>Send normal traffic</button>
        <button onClick={() => send(20 + Math.floor(Math.random() * 12))}>Launch an attack</button>
      </div>
      <p className="note">An illustration with random traffic. The trained model does not run here.</p>
    </div>
  );
}
