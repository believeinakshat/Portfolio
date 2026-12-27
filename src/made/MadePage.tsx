import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, GithubLogo } from '@phosphor-icons/react';
import Particles from '../components/effects/Particles';
import { HandleLogo } from '../components/layout/Logo';
import { ThemeButton } from '../components/layout/ThemeButton';
import { made } from './projects';

const external = { target: '_blank', rel: 'noopener noreferrer' };
const inAddress = () => Math.max(0, made.findIndex((project) => window.location.hash === `#${project.id}`));

/** Black or white, whichever is easier to read on the colour. */
const inkOn = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 140 ? '#14151f' : '#ffffff';
};

/** A brand colour. Pressing it copies its code. */
function Swatch({ hex, name, use }: { hex: string; name: string; use: string }) {
  const [note, setNote] = useState('');
  useEffect(() => {
    if (!note) return;
    const timer = setTimeout(() => setNote(''), 1600);
    return () => clearTimeout(timer);
  }, [note]);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(hex);
      setNote('Copied');
    } catch {
      setNote("Couldn't copy"); // the browser can refuse
    }
  };
  return (
    <li className="swatch">
      <button style={{ '--colour': hex, '--on': inkOn(hex) } as React.CSSProperties} onClick={copy} aria-label={`Copy ${name}, ${hex}`} title="Copy the code">
        {note === 'Copied' && <Check size={18} weight="bold" aria-hidden="true" />}{note || hex}
      </button>
      <strong>{name}</strong>
      <span className="muted">{use}</span>
      <span className="sr-only" role="status">{note && `${name}: ${note}`}</span>
    </li>
  );
}

/** How each project was made: one at a time, chosen by the address, such as #airs. */
export default function MadePage() {
  const [index, setIndex] = useState(inAddress);
  const tabs = useRef<HTMLElement>(null);
  const project = made[index];
  const next = made[(index + 1) % made.length];
  const isSite = project.id === 'portfolio';
  const back = isSite ? '/' : `/#project-${project.id}`; // the card this story belongs to
  const backText = isSite ? 'Back to the Portfolio' : `Back to ${project.name} in my projects`;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  useEffect(() => {
    const follow = () => { setIndex(inAddress()); window.scrollTo({ top: 0, behavior: 'instant' }); };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  useEffect(() => {
    document.title = `How ${project.name} was made | Akshat Sharma`;
    const row = tabs.current;
    const chosen = row?.querySelector<HTMLElement>('[aria-current]');
    if (row && chosen) row.scrollLeft = chosen.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  }, [project]);

  return (
    <>
      <a className="skip" href="#main" onClick={(event) => { event.preventDefault(); document.getElementById('main')?.focus(); }}>Skip to content</a>
      <Particles playing={!still} />
      <a className="brand" href={back} aria-label={`Believe in Akshat. ${backText}`} title={backText}><HandleLogo /></a>
      <ThemeButton />
      <main id="main" className="wrap made" tabIndex={-1}>
        <p className="made-kicker">How it was made</p>
        <nav ref={tabs} className="made-tabs" aria-label="Projects">
          {made.map((item, i) => (
            <a key={item.id} href={`#${item.id}`} aria-current={i === index ? 'page' : undefined}><img src={item.logo} alt="" width="24" height="24" />{item.name}</a>
          ))}
        </nav>

        <article key={project.id}>
          <header className="card made-top">
            <img src={project.logo} alt="" width="84" height="84" />
            <div>
              <h1>{project.name}</h1>
              {project.full && <p className="muted">{project.full}</p>}
              <p className="quip">{project.line}</p>
              <p className="links">
                <a href={project.open.href}>{project.open.label}<ArrowRight size={18} weight="bold" aria-hidden="true" /></a>
                {project.code && <a href={project.code} {...external}><GithubLogo size={20} weight="duotone" aria-hidden="true" />View the code</a>}
              </p>
            </div>
            <dl>{project.facts.map(([name, value]) => <div key={name}><dt>{name}</dt><dd>{value}</dd></div>)}</dl>
          </header>

          <section className="made-idea" aria-labelledby="idea">
            <h2 id="idea">The idea</h2>
            <div>{project.idea.map((text) => <p key={text}>{text}</p>)}</div>
          </section>

          <section aria-labelledby="steps">
            <h2 id="steps">How it got here</h2>
            <ol className="card steps">
              {project.steps.map(([title, text]) => <li key={title}><div><h3>{title}</h3><p>{text}</p></div></li>)}
            </ol>
          </section>

          {project.dropped.length > 0 && (
            <section aria-labelledby="dropped">
              <h2 id="dropped">Ideas that didn't make it</h2>
              <ul className="dropped">
                {project.dropped.map(([title, text]) => <li key={title}><h3>{title}</h3><p>{text}</p></li>)}
              </ul>
            </section>
          )}

          <section aria-labelledby="look">
            <h2 id="look">Colours and look</h2>
            <ul className="swatches">{project.colours.map(([hex, name, use]) => <Swatch key={hex} hex={hex} name={name} use={use} />)}</ul>
            <p className="made-look">{project.look} <span className="muted">Font: {project.font}.</span></p>
          </section>

          <section className="made-pair">
            <div className="card">
              <h2>Tools</h2>
              <dl className="toolbox">
                {project.tools.map(([group, items]) => <div key={group}><dt>{group}</dt><dd className="tags">{items.map((item) => <span key={item}>{item}</span>)}</dd></div>)}
              </dl>
            </div>
            <div className="card">
              <h2>Skills it took</h2>
              <p className="tags">{project.skills.map((skill) => <span key={skill}>{skill}</span>)}</p>
              <p className="links"><a href="/#skills">See all my skills</a></p>
            </div>
          </section>

          <section className="made-pair">
            <div>
              <h2>Good to know</h2>
              <ul className="dots">{project.limits.map((text) => <li key={text}>{text}</li>)}</ul>
            </div>
            {project.credits.length > 0 && (
              <div>
                <h2>Credits</h2>
                <ul className="dots">{project.credits.map(([name, href]) => <li key={href}><a href={href} {...external}>{name}</a></li>)}</ul>
                {project.note && <p className="note">{project.note}</p>}
              </div>
            )}
          </section>

          <nav className="made-end" aria-label="Where to next">
            <a className="made-back" href={back}><ArrowLeft size={18} weight="bold" aria-hidden="true" />{backText}</a>
            <a className="made-next" href={`#${next.id}`}>
              <img src={next.logo} alt="" width="48" height="48" />
              <span><span className="muted">Next</span><strong>How {next.name} was made</strong></span>
              <ArrowRight size={22} weight="bold" aria-hidden="true" />
            </a>
          </nav>
        </article>
      </main>
    </>
  );
}
