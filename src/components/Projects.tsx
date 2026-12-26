import { moreProjects, paperUrl } from '../data';
import CipherDemo from './CipherDemo';
import ScoreDemo from './ScoreDemo';
import TrafficDemo from './TrafficDemo';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export default function Projects() {
  return (
    <section id="projects" className="wrap" aria-labelledby="projects-title">
      <h2 id="projects-title">Please do touch the projects</h2>
      <div className="projects">
        <article id="project-nebula" className="card wide">
          <div>
            <h3>Nebula</h3>
            <p className="quip">Slide your way to top salesperson.</p>
            <p>Sales analytics dashboard for real estate teams. It converts each agent's daily activity into a weighted score that drives the leaderboard, badges and charts.</p>
            <p className="tags"><span>Next.js</span><span>TypeScript</span><span>Tailwind CSS</span><span>Recharts</span></p>
            <p className="links"><a href="https://github.com/believeinakshat/Nebula" {...external}>View Nebula code</a></p>
          </div>
          <ScoreDemo />
        </article>

        <article id="project-airs" className="card">
          <h3>Automated Incident Response System</h3>
          <p className="quip">Launch an attack. I'll wait.</p>
          <p>Detects and responds to network threats automatically, with IP blocking, alerting and a monitoring dashboard. Random Forest classifier with SMOTE and Optuna, reaching 94.7% accuracy on UNSW-NB15.</p>
          <p className="links">
            <a href={paperUrl} {...external}>Read the paper</a>
            <a href="https://github.com/believeinakshat/AIRS" {...external}>View AIRS code</a>
          </p>
          <TrafficDemo />
        </article>

        <article id="project-axcrypt" className="card">
          <h3>Axcrypt</h3>
          <p className="quip">Tell it a secret. It won't repeat it.</p>
          <p>Python application for encrypting and decrypting data using AES. Developed in a team of two.</p>
          <CipherDemo />
        </article>
      </div>

      <h3 id="more-projects" className="more-title">More projects, same curiosity</h3>
      <ul className="card list">
        {moreProjects.map((project) => (
          <li key={project.name}>
            <strong>{project.name}</strong>
            <div><p>{project.text}</p><p className="muted">{project.tags}</p></div>
            {project.href && <a href={project.href} {...external} aria-label={`View ${project.name} code`}>View code</a>}
          </li>
        ))}
      </ul>
    </section>
  );
}
