import { BookOpenText, Certificate } from '@phosphor-icons/react';
import { certifications, paperUrl } from '../../data';

export default function Credentials() {
  return (
    <section id="credentials" className="wrap" aria-labelledby="credentials-title">
      <h2 id="credentials-title">Published, not just posted</h2>
      <p className="intro">Research and certifications.</p>
      <div className="credentials">
        <article className="card paper">
          <span className="tile paper-tile" aria-hidden="true"><BookOpenText size={30} weight="duotone" /></span>
          <h3>Automated Incident Response System for Cybersecurity Threat Mitigation</h3>
          <p>Springer Nature, November 2025. Co-authored with Dr. Alka Chaudhary and presented at the 10th International Conference on ICT for Sustainable Development (ICT4SD 2025).</p>
          <p className="links"><a href={paperUrl} target="_blank" rel="noopener noreferrer">Read the paper on Springer</a></p>
        </article>
        <ul className="card certs">
          {certifications.map((item) => (
            <li key={item.name}>
              <span className="tile cert-tile" aria-hidden="true"><Certificate size={25} weight="duotone" /></span>
              <div><strong>{item.name}</strong><span className="muted">{item.issuer}, {item.date}</span></div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
