import { useRef, useState } from 'react';
import type { KeyboardEvent } from 'react';
import { ArrowCounterClockwise, ArrowRight } from '@phosphor-icons/react';
import { stages } from '../../data';
import Particles from '../effects/Particles';

export default function Delivery({ playing }: { playing: boolean }) {
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const last = active === stages.length - 1;

  const onKey = (event: KeyboardEvent) => {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const move = moves[event.key];
    if (!move) return;
    event.preventDefault();
    const next = (active + move + stages.length) % stages.length;
    setActive(next);
    tabs.current[next]?.focus();
  };

  return (
    <section id="bookmag" className="wrap" aria-labelledby="bookmag-title">
      <div className="blue starry">
        <Particles panel playing={playing} />
        <h2 id="bookmag-title">BookMAG: from blank page to a team of 8</h2>
        <div className="stages" role="tablist" aria-label="Delivery stages" onKeyDown={onKey}>
          {stages.map((stage, i) => (
            <button
              key={stage.name}
              ref={(node) => { tabs.current[i] = node; }}
              id={`stage-${i}`}
              role="tab"
              aria-selected={i === active}
              aria-controls="stage-panel"
              tabIndex={i === active ? 0 : -1}
              className={i <= active ? 'done' : undefined}
              onClick={() => setActive(i)}
            >
              {stage.name}
            </button>
          ))}
        </div>
        <div className="stage">
          <div id="stage-panel" role="tabpanel" aria-labelledby={`stage-${active}`}>
            <p className="lead">{stages[active].text}</p>
            <p>Output: <strong>{stages[active].output}</strong></p>
          </div>
          <button className="cta" onClick={() => setActive(last ? 0 : active + 1)}>
            {last ? 'Start again' : 'Next stage'}
            {last ? <ArrowCounterClockwise size={20} weight="bold" aria-hidden="true" /> : <ArrowRight size={20} weight="bold" aria-hidden="true" />}
          </button>
        </div>
      </div>
    </section>
  );
}
