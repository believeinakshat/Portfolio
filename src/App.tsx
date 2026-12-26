import { useCallback, useState } from 'react';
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
