import { useEffect, useRef, useState } from 'react';
import { BookOpenText, Pause, Play } from '@phosphor-icons/react';
import { certifications, paperUrl } from '../../data';

type Preview = { image: string; left: number; top: number; width: number; height: number };

/** Sizes the preview and puts it above or below the certificate, whichever side has more room. */
function place(cert: HTMLImageElement, image: string): Preview {
  const box = cert.getBoundingClientRect();
  const screen = document.documentElement;
  const bar = 90; // Room for the menu bar, at the top on a computer and at the bottom on a phone.
  const gap = 14;
  const above = box.top - bar - gap;
  const below = screen.clientHeight - box.bottom - bar - gap;
  const shape = cert.naturalWidth / cert.naturalHeight || 1;
  const width = Math.min(460, screen.clientWidth - 32, Math.min(360, Math.max(above, below)) * shape);
  const height = width / shape;
  const middle = box.left + box.width / 2 - width / 2;
  return {
    image,
    width,
    height,
    left: Math.max(16, Math.min(middle, screen.clientWidth - width - 16)),
    top: above >= below ? box.top - gap - height : box.bottom + gap,
  };
}

type RunProps = { copy?: boolean; onPoint: (cert: HTMLImageElement, image: string) => void; onLeave: () => void; onTap: (cert: HTMLImageElement, image: string) => void };

/** One run of certificates. The strip shows it three times so that it can loop without a gap. */
function Run({ copy = false, onPoint, onLeave, onTap }: RunProps) {
  return (
    <ul className={copy ? 'cert-run copy' : 'cert-run'} aria-hidden={copy || undefined}>
      {certifications.map((item) => (
        <li key={item.text}>
          <img
            className="cert" src={item.image} alt={copy ? '' : item.text} decoding="async" draggable={false}
            onPointerEnter={(event) => event.pointerType === 'mouse' && onPoint(event.currentTarget, item.image)}
            onPointerLeave={(event) => event.pointerType === 'mouse' && onLeave()}
            onClick={(event) => onTap(event.currentTarget, item.image)}
          />
        </li>
      ))}
    </ul>
  );
}

export default function Credentials() {
  const [paused, setPaused] = useState(false);
  const [preview, setPreview] = useState<Preview | null>(null);
  const timer = useRef(0);

  const close = () => {
    window.clearTimeout(timer.current);
    setPreview(null);
  };
  const run = {
    // A short wait, so that nothing pops up when the mouse only passes over the strip.
    onPoint: (cert: HTMLImageElement, image: string) => {
      window.clearTimeout(timer.current);
      timer.current = window.setTimeout(() => setPreview(place(cert, image)), 180);
    },
    onLeave: close,
    onTap: (cert: HTMLImageElement, image: string) => {
      window.clearTimeout(timer.current);
      setPreview(place(cert, image));
    },
  };

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!preview) return;
    const hide = () => setPreview(null);
    const onKey = (event: KeyboardEvent) => event.key === 'Escape' && hide();
    const onDown = (event: PointerEvent) => !(event.target instanceof Element && event.target.closest('.cert')) && hide();
    window.addEventListener('scroll', hide, { capture: true, passive: true });
    window.addEventListener('resize', hide);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('scroll', hide, { capture: true });
      window.removeEventListener('resize', hide);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [preview]);

  return (
    <section id="credentials" aria-labelledby="credentials-title">
      <div className="wrap">
        <h2 id="credentials-title">Published, not just posted</h2>
        <p className="intro">Research and certifications.</p>
        <article className="card paper">
          <span className="tile paper-tile" aria-hidden="true"><BookOpenText size={30} weight="duotone" /></span>
          <div>
            <h3>Automated Incident Response System for Cybersecurity Threat Mitigation</h3>
            <p>Springer Nature, November 2025. Co-authored with Dr. Alka Chaudhary and presented at the 10th International Conference on ICT for Sustainable Development (ICT4SD 2025).</p>
            <p className="links"><a href={paperUrl} target="_blank" rel="noopener noreferrer">Read the paper on Springer</a></p>
          </div>
        </article>
        <div className="certs-head">
          <h3 id="certs-title">Certificates</h3>
          <button type="button" className="certs-pause" onClick={() => setPaused(!paused)}>
            {paused ? <Play size={18} weight="fill" aria-hidden="true" /> : <Pause size={18} weight="fill" aria-hidden="true" />}
            {paused ? 'Play' : 'Pause'}
          </button>
        </div>
      </div>
      <div className={paused || preview ? 'marquee paused' : 'marquee'} role="region" aria-labelledby="certs-title" tabIndex={0}>
        <div className="marquee-track"><Run {...run} /><Run copy {...run} /><Run copy {...run} /></div>
      </div>
      {preview && (
        <img
          key={preview.image} className="cert-preview" src={preview.image} alt="" aria-hidden="true"
          style={{ left: preview.left, top: preview.top, width: preview.width, height: preview.height }}
        />
      )}
    </section>
  );
}
