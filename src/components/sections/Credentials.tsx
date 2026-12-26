import { useState } from 'react';
import { BookOpenText, Certificate, Pause, Play } from '@phosphor-icons/react';
import { certifications, paperUrl } from '../../data';

/** One run of certificates. The strip shows it twice so that it can loop without a gap. */
function Run({ copy = false }: { copy?: boolean }) {
  return (
    <ul className={copy ? 'cert-run copy' : 'cert-run'} aria-hidden={copy || undefined}>
      {certifications.map((item) => (
        <li key={item.name} className="cert">
          <span className="tile cert-tile" aria-hidden="true"><Certificate size={25} weight="duotone" /></span>
          <strong>{item.name}</strong>
          <span className="muted">{item.issuer}, {item.date}</span>
        </li>
      ))}
    </ul>
  );
}

export default function Credentials() {
  const [paused, setPaused] = useState(false);

  return (
    <section id="credentials" className="wrap" aria-labelledby="credentials-title">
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
      <div className={paused ? 'marquee paused' : 'marquee'} role="region" aria-labelledby="certs-title" tabIndex={0}>
        <div className="marquee-track"><Run /><Run copy /></div>
      </div>
    </section>
  );
}
