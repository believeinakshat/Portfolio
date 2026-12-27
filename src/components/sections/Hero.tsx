import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, CaretDoubleDown, Pause, Play } from '@phosphor-icons/react';
import { person, visitors } from '../../data';
import { SecretDoor } from './SecretDoor';

// Loaded after the text. If it cannot load, the hero falls back to a plain page.
const Portal = lazy(() => import('../portal/Portal'));

const TRIP_MS = 3200;
const noTrip = '(prefers-reduced-motion: reduce), (max-height: 559px)';

/** Scrolls with a slow start and a soft landing. Any input from the visitor takes over at once. */
function glideTo(top: number, onArrive: () => void) {
  const from = window.scrollY;
  const start = performance.now();
  let stopped = false;
  const stop = () => { stopped = true; };
  const inputs = ['wheel', 'touchstart', 'keydown', 'pointerdown'];
  inputs.forEach((name) => window.addEventListener(name, stop, { passive: true }));
  const step = (now: number) => {
    const t = Math.min(1, Math.max(0, (now - start) / TRIP_MS));
    const eased = t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
    if (!stopped) window.scrollTo({ top: from + (top - from) * eased, behavior: 'instant' });
    if (!stopped && t < 1) requestAnimationFrame(step);
    else {
      inputs.forEach((name) => window.removeEventListener(name, stop));
      if (!stopped) onArrive();
    }
  };
  requestAnimationFrame(step);
}

interface Props {
  /** Runs the opening scene and the particles behind the whole page. */
  playing: boolean;
  onPlaying: (playing: boolean) => void;
}

export default function Hero({ playing, onPlaying }: Props) {
  const [visitor, setVisitor] = useState(visitors[0]);
  const [travel, setTravel] = useState(() => !window.matchMedia(noTrip).matches);
  const [failed, setFailed] = useState(false);
  const track = useRef<HTMLElement>(null);
  const intro = useRef<HTMLDivElement>(null);
  const arrival = useRef<HTMLDivElement>(null);
  const moving = travel && !failed;
  const fail = useCallback(() => setFailed(true), []);

  useEffect(() => {
    const query = window.matchMedia(noTrip);
    const update = () => setTravel(!query.matches);
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // Only the side of the portal you are on can be clicked or reached with the keyboard.
  useEffect(() => {
    const update = () => {
      if (!track.current || !intro.current || !arrival.current) return;
      const length = track.current.offsetHeight - window.innerHeight;
      const inside = moving && -track.current.getBoundingClientRect().top > length * 0.7;
      intro.current.inert = inside;
      arrival.current.inert = moving && !inside;
    };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, [moving]);

  const enter = () => {
    const land = () => arrival.current?.querySelector('h2')?.focus({ preventScroll: true });
    if (!moving || !track.current) {
      arrival.current?.scrollIntoView();
      land();
      return;
    }
    glideTo(track.current.offsetTop + track.current.offsetHeight - window.innerHeight, land);
  };

  return (
    <section id="home" ref={track} className={moving ? 'hero travels' : 'hero'} aria-labelledby="hero-title">
      <div className="portal">
        {!failed && <Suspense fallback={null}><Portal playing={playing} travel={moving} onFail={fail} /></Suspense>}
        <div className="wrap intro-side" ref={intro}>
          <div>
            <p className="hello">Hi, I'm Akshat Sharma <span className="handle">@{person.handle}</span></p>
            <h1 id="hero-title">I turn big ideas into plans people can actually build.</h1>
            <p>Technical Project Manager in Dubai, leading BookMAG, an AI‑powered travel platform, and the team of 8 bringing it to life.</p>
            <button className="cta" onClick={enter}>Step inside<CaretDoubleDown size={18} weight="bold" aria-hidden="true" /></button>
          </div>
          <div className="portal-spot">{!failed && <SecretDoor />}</div>
          <button className="motion" onClick={() => onPlaying(!playing)} aria-label={playing ? 'Pause the animation' : 'Play the animation'}>
            {playing ? <Pause size={19} weight="fill" /> : <Play size={19} weight="fill" />}
          </button>
        </div>
        <div className="arrival" ref={arrival}>
          <div className="wrap">
            <h2 tabIndex={-1}>What brings you here?</h2>
            <div className="row">
              {visitors.map((item) => (
                <button key={item.id} aria-pressed={item.id === visitor.id} onClick={() => setVisitor(item)}>{item.choice}</button>
              ))}
            </div>
            <p aria-live="polite">{visitor.next}</p>
            <a className="cta" href={visitor.href}>{visitor.action}<ArrowRight size={20} weight="bold" aria-hidden="true" /></a>
          </div>
        </div>
      </div>
    </section>
  );
}
