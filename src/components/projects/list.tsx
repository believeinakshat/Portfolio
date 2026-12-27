import type { ReactNode } from 'react';
import { paperUrl } from '../../data';
import AirsGame from '../demos/AirsGame';
import CipherDemo from '../demos/CipherDemo';
import HealthWiseGame from '../demos/HealthWiseGame';
import NasdockGame from '../demos/NasdockGame';
import ScoreDemo from '../demos/ScoreDemo';
import { LogoLink } from './LogoLink';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export interface Project { id: string; name: string; logo: string; text: ReactNode; demo: ReactNode }

/** The cards in the drawer, back to front: oldest at the back, newest at the front, by the month each was finished. `demo` is the game or demo beside the text. */
export const projects: Project[] = [
  {
    id: 'axcrypt', name: 'Axcrypt', logo: '/logos/axcrypt.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/logos/axcrypt.svg" href="#cipher-text" label="Try Axcrypt" />
        <div>
          <h3>Axcrypt</h3>
          <p className="quip">Tell it a secret. It won't repeat it.</p>
          <p>Python application for encrypting and decrypting data using AES. Developed in a team of two.</p>
        </div>
      </div>
    ),
    demo: <CipherDemo />,
  },
  {
    id: 'nasdock', name: 'NasDock', logo: '/nasdock/icon.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/nasdock/icon.svg" href="/nasdock/index.html" label="Open the full NasDock page" />
        <div>
          <h3>NasDock</h3>
          <p className="quip">Up, down, or nowhere much? Go on, guess.</p>
          <p>Estimates how far a US stock could move in the next three trading days, and how likely it is to rise, fall or stay close. A small Keras neural network sets the range. In 49,400 checks on dates it never trained on, 78 in 100 prices ended inside it.</p>
          <p className="tags"><span>Python</span><span>Keras</span><span>pandas</span><span>JavaScript</span></p>
          <p className="links">
            <a href="/nasdock/index.html">Open the full page</a>
            <a href="https://github.com/believeinakshat/Nasdock" {...external}>View NasDock code</a>
          </p>
        </div>
      </div>
    ),
    demo: <NasdockGame />,
  },
  {
    id: 'healthwise', name: 'HealthWise', logo: '/healthwise/icon.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/healthwise/icon.svg" href="/healthwise/index.html" label="Open HealthWise" />
        <div>
          <h3>HealthWise</h3>
          <p className="quip">Meet Sam. Sam could use a hand.</p>
          <p>Three quick checks that estimate your risk of type 2 diabetes, heart disease and stroke, and chronic kidney disease. Each one uses a published medical score. Your answers never leave your browser.</p>
          <p className="tags"><span>Next.js</span><span>React</span><span>TypeScript</span><span>Tailwind CSS</span></p>
          <p className="links">
            <a href="/healthwise/index.html">Check your own risk</a>
            <a href="https://github.com/believeinakshat/healthWise" {...external}>View HealthWise code</a>
          </p>
        </div>
      </div>
    ),
    demo: <HealthWiseGame />,
  },
  {
    id: 'airs', name: 'A.I.R.S.', logo: '/airs/icon.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/airs/icon.svg" href="/airs/index.html" label="Open the full AIRS dashboard" />
        <div>
          <h3>A.I.R.S.</h3>
          <p className="full-name">Automated Incident Response System</p>
          <p className="quip">Spot the attack. I'll wait.</p>
          <p>Detects network attacks and logs a simulated block for each one, with a monitoring dashboard and a playable mode. Random Forest classifier with SMOTE and Optuna, reaching 90.1% accuracy on 175,341 UNSW-NB15 test connections.</p>
          <p className="links">
            <a href="/airs/index.html">Open the full dashboard</a>
            <a href={paperUrl} {...external}>Read the paper</a>
            <a href="https://github.com/believeinakshat/AIRS" {...external}>View AIRS code</a>
          </p>
        </div>
      </div>
    ),
    demo: <AirsGame />,
  },
  {
    id: 'nebula', name: 'Nebula', logo: '/logos/nebula.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/logos/nebula.svg" href="https://github.com/believeinakshat/Nebula" label="View Nebula code" />
        <div>
          <h3>Nebula</h3>
          <p className="quip">Slide your way to top salesperson.</p>
          <p>Sales analytics dashboard for real estate teams. It converts each agent's daily activity into a weighted score that drives the leaderboard, badges and charts.</p>
          <p className="tags"><span>Next.js</span><span>TypeScript</span><span>Tailwind CSS</span><span>Recharts</span></p>
          <p className="links"><a href="https://github.com/believeinakshat/Nebula" {...external}>View Nebula code</a></p>
        </div>
      </div>
    ),
    demo: <ScoreDemo />,
  },
];
