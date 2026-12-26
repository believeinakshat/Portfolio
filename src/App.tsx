import { useCallback, useEffect, useState } from 'react';
import About from './components/About';
import Contact from './components/Contact';
import Credentials from './components/Credentials';
import Delivery from './components/Delivery';
import Header from './components/Header';
import Hero from './components/Hero';
import Journey from './components/Journey';
import Projects from './components/Projects';
import Skills from './components/Skills';

export default function App() {
  const [job, setJob] = useState('bookmag');

  // The browser looks for the linked section before React has drawn it, so go there once it exists.
  useEffect(() => {
    const [visit] = performance.getEntriesByType('navigation') as PerformanceNavigationTiming[];
    if (visit && visit.type !== 'navigate') return; // a reload or Back keeps its own place
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant' });
  }, []);

  const openTicket = useCallback((id: string) => {
    setJob(id);
    document.getElementById('journey')?.scrollIntoView();
  }, []);

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <Header />
      <main id="main">
        <Hero />
        <div className="sheet">
          <Journey selected={job} onSelect={setJob} />
          <Delivery />
          <Projects />
          <Skills onShow={openTicket} />
          <Credentials />
          <About />
        </div>
      </main>
      <Contact />
    </>
  );
}
