import type { ReactNode } from 'react';
import { paperUrl } from '../../data';
import AirsGame from '../demos/AirsGame';
import BreakIt from '../demos/BreakIt';
import GolaGlobe from '../demos/GolaGlobe';
import HealthWiseGame from '../demos/HealthWiseGame';
import NasdockGame from '../demos/NasdockGame';
import SalesChart from '../demos/SalesChart';
import SilaGame from '../demos/SilaGame';
import { HowMade } from './HowMade';
import { LogoLink } from './LogoLink';

const external = { target: '_blank', rel: 'noopener noreferrer' };

export interface Project { id: string; name: string; logo: string; text: ReactNode; demo: ReactNode }

/** The cards in the drawer, back to front: Gola at the very back, then oldest to newest by the month each was finished. `demo` is the game or demo beside the text. */
export const projects: Project[] = [
  {
    id: 'gola', name: 'Gola', logo: '/gola/icon.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/gola/icon.svg" href="/gola/index.html" label="Open Gola" />
        <div>
          <h3>Gola</h3>
          <p className="quip">Go on, give it a spin.</p>
          <p>Glowing globes you can fly through, and the real Moon, Earth, Mars and Sun. The Solar System is at its true sizes and distances, with positions that match NASA's.</p>
          <p className="tags"><span>Next.js</span><span>TypeScript</span><span>React Three Fiber</span><span>GLSL</span></p>
          <p className="links">
            <a href="/gola/index.html">Open Gola</a>
            <HowMade id="gola" />
          </p>
        </div>
      </div>
    ),
    demo: <GolaGlobe />,
  },
  {
    id: 'games', name: 'Game Sales', logo: '/logos/games.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/logos/games.svg" href="/games/index.html" label="Open Game Sales" />
        <div>
          <h3>Video Game Sales Analysis</h3>
          <p className="full-name">Team project, three people</p>
          <p className="quip">Half of all sales. Just 1,101 games.</p>
          <p>We took 16,598 video games apart by year, region and genre, and built a Tableau dashboard. Here, every game is a dot on a globe. Go on, spin it.</p>
          <p className="tags"><span>Python</span><span>NumPy</span><span>Pandas</span><span>Matplotlib</span></p>
          <p className="links">
            <a href="/games/index.html">Open Game Sales</a>
            <a href="https://github.com/YatharthChamoli/Video-Game-Sales-Analysis" {...external}>View the original code</a>
            <HowMade id="games" />
          </p>
        </div>
      </div>
    ),
    demo: <SalesChart />,
  },
  {
    id: 'axcrypt', name: 'AxCrypt', logo: '/logos/axcrypt.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/logos/axcrypt.svg" href="https://github.com/YatharthChamoli/AxCrypt" label="View the original AxCrypt code" />
        <div>
          <h3>AxCrypt</h3>
          <p className="full-name">Team project, two people</p>
          <p className="quip">Three locks. Bet you can't open them all.</p>
          <p>A small desktop app that scrambles a message behind a password and brings it back. The 2024 original used simple Base64 encoding, and one password for everyone. So here's a game about why that isn't enough.</p>
          <p className="tags"><span>Python</span><span>Tkinter</span><span>AES in the game</span></p>
          <p className="links">
            <a href="https://github.com/YatharthChamoli/AxCrypt" {...external}>View the original code</a>
            <HowMade id="axcrypt" />
          </p>
        </div>
      </div>
    ),
    demo: <BreakIt />,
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
            <HowMade id="nasdock" />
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
            <HowMade id="healthwise" />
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
            <HowMade id="airs" />
          </p>
        </div>
      </div>
    ),
    demo: <AirsGame />,
  },
  {
    id: 'sila', name: 'Sila', logo: '/sila/icon.svg',
    text: (
      <div className="project-text">
        <LogoLink src="/sila/icon.svg" href="/sila/index.html" label="Open Sila" />
        <div>
          <h3>Sila <span lang="ar" dir="rtl">صلة</span></h3>
          <p className="quip">Don't lose a customer.</p>
          <p>A CRM for any business. It gives each salesperson one list for the day, shows which products fit a customer and why, and tells the manager who is being forgotten. Real estate has its own version.</p>
          <p className="tags"><span>Next.js</span><span>React</span><span>TypeScript</span><span>Supabase</span></p>
          <p className="links">
            <a href="/sila/index.html">Open Sila</a>
            <a href="https://github.com/believeinakshat/Sila" {...external}>View Sila code</a>
            <HowMade id="sila" />
          </p>
        </div>
      </div>
    ),
    demo: <SilaGame />,
  },
];
