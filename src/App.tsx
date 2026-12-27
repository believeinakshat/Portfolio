import { useCallback, useEffect, useState } from 'react';
import About from './components/sections/About';
import Particles from './components/effects/Particles';
import Contact from './components/sections/Contact';
import Credentials from './components/sections/Credentials';
import Delivery from './components/sections/Delivery';
import Header from './components/layout/Header';
import Hero from './components/sections/Hero';
import Journey from './components/sections/Journey';
import Projects from './components/sections/Projects';
import Skills from './components/sections/Skills';

export default function App() {
  const [job, setJob] = useState('bookmag');
  const [playing, setPlaying] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches);

  // The browser looks for the linked section before React has drawn it, so go there once it exists.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (visit && visit.type !== 'navigate') return; // a reload or Back keeps its own place
    const id = window.location.hash.slice(1);
    // The drawer opens the right project by itself, so a project link only needs the section.
    if (id) document.getElementById(id.startsWith('project-') ? 'projects' : id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const openTicket = useCallback((id: string) => {
    setJob(id);
    document.getElementById('journey')?.scrollIntoView();
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Particles playing={playing} />
      <Header />
      <main id="main">
        <Hero playing={playing} onPlaying={setPlaying} />
        <div className="sheet">
          <Journey selected={job} onSelect={setJob} />
          <Delivery playing={playing} />
          <Projects />
          <Skills onShow={openTicket} />
          <Credentials />
          <About />
        </div>
      </main>
      <Contact playing={playing} />
    </>
  );
}
