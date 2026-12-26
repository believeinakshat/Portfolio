import { moreProjects, paperUrl } from '../../data';
import AirsGame from '../demos/AirsGame';
import CipherDemo from '../demos/CipherDemo';
import ScoreDemo from '../demos/ScoreDemo';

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

        <article id="project-airs" className="card wide">
          <div>
            <h3>Automated Incident Response System</h3>
            <p className="quip">Spot the attack. I'll wait.</p>
            <p>Detects network attacks and logs a simulated block for each one, with a monitoring dashboard and a playable mode. Random Forest classifier with SMOTE and Optuna, reaching 90.1% accuracy on 175,341 UNSW-NB15 test connections.</p>
            <p className="links">
              <a href="/airs/index.html">Open the full dashboard</a>
              <a href={paperUrl} {...external}>Read the paper</a>
              <a href="https://github.com/believeinakshat/AIRS" {...external}>View AIRS code</a>
            </p>
          </div>
          <AirsGame />
        </article>

        <article id="project-axcrypt" className="card wide">
          <div>
            <h3>Axcrypt</h3>
            <p className="quip">Tell it a secret. It won't repeat it.</p>
            <p>Python application for encrypting and decrypting data using AES. Developed in a team of two.</p>
          </div>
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
