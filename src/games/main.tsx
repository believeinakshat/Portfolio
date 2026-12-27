import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Lightbulb } from '@phosphor-icons/react';
import SalesChart from '../components/demos/SalesChart';
import { HandleLogo } from '../components/layout/Logo';
import '../index.css';
import './games.css';

const back = 'Back to Game Sales in my projects';

/** Game Sales on its own page: the card's dots, as big as the screen. */
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <header className="games-top">
      <a className="glass" href="/#project-games" aria-label={`Believe in Akshat. ${back}`} title={back}><HandleLogo /></a>
      <a className="glass bulb" href="/made/index.html#games" aria-label="How it was made" title="How it was made"><Lightbulb size={24} weight="duotone" aria-hidden="true" /></a>
    </header>
    <main><h1>Game Sales</h1><SalesChart page /></main>
  </StrictMode>
);
