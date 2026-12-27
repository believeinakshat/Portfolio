import { useState } from 'react';
import { CheckCircle, CopySimple, DownloadSimple, GithubLogo, LinkedinLogo, MapPin } from '@phosphor-icons/react';
import { person } from '../../data';
import Particles from '../effects/Particles';
import { HandleLogo } from '../layout/Logo';

export default function Contact({ playing }: { playing: boolean }) {
  const [status, setStatus] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(person.email);
      setStatus('Copied. Talk soon.');
    } catch {
      setStatus('Copying is blocked here. Select the address instead.');
    }
  };

  return (
    <footer id="contact" className="contact starry">
      <Particles panel playing={playing} />
      <div className="wrap">
        <div>
          <h2>You've read this far. You're starting to believe.</h2>
          <p className="email"><a href={`mailto:${person.email}`}>{person.email}</a></p>
          <div className="row">
            <button className="cta" onClick={copy}>{status === 'Copied. Talk soon.' ? <CheckCircle size={21} weight="fill" /> : <CopySimple size={21} weight="duotone" />}Copy email</button>
            <a className="glass" href="/cv/Akshat-Sharma-CV.pdf" download><DownloadSimple size={22} weight="duotone" aria-hidden="true" />Download CV</a>
            <a className="glass" href={person.linkedin} target="_blank" rel="noopener noreferrer"><LinkedinLogo size={22} weight="fill" aria-hidden="true" />LinkedIn</a>
            <a className="glass" href={person.github} target="_blank" rel="noopener noreferrer"><GithubLogo size={22} weight="fill" aria-hidden="true" />GitHub</a>
          </div>
          <p aria-live="polite" className="status">{status}</p>
          <p>Find me on GitHub as @{person.handle}</p>
          <p className="place"><MapPin size={21} weight="duotone" aria-hidden="true" />{person.location}</p>
        </div>
        <HandleLogo className="handle-logo" />
      </div>
    </footer>
  );
}
