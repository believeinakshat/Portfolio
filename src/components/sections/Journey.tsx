import { useEffect, useRef } from 'react';
import { AirplaneTilt, ArrowLeft, ArrowRight } from '@phosphor-icons/react';
import { experiences } from '../../data';

/** Oldest first, so the journey reads left to right. */
const stops = [...experiences].reverse();

interface Props {
  selected: string;
  onSelect: (id: string) => void;
}

export default function Journey({ selected, onSelect }: Props) {
  const route = useRef<HTMLDivElement>(null);
  const index = stops.findIndex((stop) => stop.id === selected);
  const job = stops[index];

  // Keep the chosen stop in view on narrow screens without moving the page.
  useEffect(() => {
    const box = route.current;
    if (!box) return;
    const width = box.scrollWidth;
    box.scrollTo({ left: ((index + 0.5) / stops.length) * width - box.clientWidth / 2 });
  }, [index]);

  return (
    <section id="journey" className="wrap" aria-labelledby="journey-title">
      <div className="head">
        <div>
          <h2 id="journey-title">Eight stops. No lost luggage.</h2>
          <p>Pick a stop in my career and open its ticket.</p>
        </div>
        <div className="row">
          <button className="round" aria-label="Previous stop" disabled={index === 0} onClick={() => onSelect(stops[index - 1].id)}><ArrowLeft size={20} weight="bold" /></button>
          <button className="round" aria-label="Next stop" disabled={index === stops.length - 1} onClick={() => onSelect(stops[index + 1].id)}><ArrowRight size={20} weight="bold" /></button>
        </div>
      </div>

      <div className="route" ref={route}>
        <div className="track">
          <span className="line" aria-hidden="true"><i style={{ width: `${(index / (stops.length - 1)) * 100}%` }} /></span>
          <span className="plane" aria-hidden="true" style={{ left: `${((index + 0.5) / stops.length) * 100}%` }}><AirplaneTilt size={24} weight="fill" /></span>
          {stops.map((stop) => (
            <button key={stop.id} aria-pressed={stop.id === selected} onClick={() => onSelect(stop.id)}>
              <span className="dot" aria-hidden="true" />
              <strong>{stop.short}</strong>
              <span>{stop.year}</span>
            </button>
          ))}
        </div>
      </div>

      <article className="ticket" key={job.id} aria-live="polite">
        <div>
          <h3>{job.position}</h3>
          <ul>{job.description.map((item) => <li key={item}>{item}</li>)}</ul>
          <p className="tags">{job.technologies.map((item) => <span key={item}>{item}</span>)}</p>
        </div>
        <dl>
          <div><dt>Company</dt><dd>{job.company}</dd></div>
          <div><dt>Dates</dt><dd>{job.duration}</dd></div>
          <div><dt>Stop</dt><dd>{index + 1} of {stops.length}</dd></div>
        </dl>
      </article>
    </section>
  );
}
