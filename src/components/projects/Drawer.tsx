import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowLeft, CaretDown, FolderOpen, FolderSimple } from '@phosphor-icons/react';
import { isPhone } from '../../hooks/usePhone';
import { projects } from './list';

/** Which of the three button places a card uses: across and back again. Neighbours differ, so every button stays readable. */
const placeOf = (index: number) => [0, 1, 2, 1][index % 4];

/** The project named in the address, such as #project-airs, or -1. */
const inAddress = () => projects.findIndex((project) => window.location.hash === `#project-${project.id}`);

/**
 * The "My projects" drawer. Closed, it shows only its name. Pressing it brings the cards up, and pressing a card
 * slides the ones in front of it down to show the project with its game. On a phone an open card fills the screen,
 * and a switch at its top changes between the text and the game.
 */
export function Drawer() {
  const [out, setOut] = useState(() => inAddress() >= 0);
  const [front, setFront] = useState(inAddress); // -1 when every card is shut
  const [seen, setSeen] = useState(() => (front < 0 ? [] : [front])); // a game loads when first shown, then keeps its place
  const [trying, setTrying] = useState(false); // on a phone, the open card shows its game instead of its text
  const [room, setRoom] = useState(0);
  const drawer = useRef<HTMLDivElement>(null);
  const inside = useRef<(HTMLDivElement | null)[]>([]);

  // The open card is as tall as what it holds.
  useLayoutEffect(() => {
    const content = inside.current[front];
    if (!content) return setRoom(0);
    const measure = () => setRoom(content.offsetHeight);
    measure();
    const resized = new ResizeObserver(measure);
    resized.observe(content);
    return () => resized.disconnect();
  }, [front]);

  // On a phone the menu steps aside while an open card fills the screen.
  useEffect(() => {
    const card = inside.current[front];
    if (!card) return;
    const page = document.documentElement.classList;
    const seen = new IntersectionObserver(([entry]) => page.toggle('in-project', entry.intersectionRatio > 0.7), { threshold: 0.7 });
    seen.observe(card);
    return () => { seen.disconnect(); page.remove('in-project'); };
  }, [front]);

  const show = (index: number) => {
    setOut(true);
    setTrying(false);
    setFront(index);
    setSeen((before) => (before.includes(index) ? before : [...before, index]));
  };

  /** Puts an open card at the top of a phone's screen. Its place is worked out, because the cards are still sliding. */
  const fillScreen = (index: number, behavior?: ScrollBehavior) => {
    const box = drawer.current!;
    const size = (name: string) => parseFloat(getComputedStyle(box).getPropertyValue(name));
    window.scrollTo({ top: box.getBoundingClientRect().top + window.scrollY + size('--tab') / 2 + 10 + index * size('--step') - 6, behavior });
  };

  // Links elsewhere on the page can ask for a project, and so can the address when the page opens.
  useEffect(() => {
    const first = inAddress();
    if (first >= 0 && isPhone()) requestAnimationFrame(() => fillScreen(first, 'instant'));
    const follow = () => {
      const index = inAddress();
      if (index < 0) return;
      show(index);
      if (isPhone()) fillScreen(index);
      else document.getElementById('projects')?.scrollIntoView();
    };
    // Pressing the link that is already in the address changes nothing there, so it is followed here.
    const again = (event: MouseEvent) => {
      const link = event.target instanceof Element && event.target.closest('a[href^="#project-"]');
      if (link && link.getAttribute('href') === window.location.hash) follow();
    };
    window.addEventListener('hashchange', follow);
    window.addEventListener('click', again);
    return () => {
      window.removeEventListener('hashchange', follow);
      window.removeEventListener('click', again);
    };
  }, []);

  // Cards open upwards on the page, so go to the top of the drawer once it is out.
  const press = (index: number) => {
    if (index === front) return setFront(-1);
    show(index);
    if (!isPhone()) return drawer.current?.scrollIntoView();
    fillScreen(index);
    requestAnimationFrame(() => inside.current[index]?.querySelector('button')?.focus({ preventScroll: true })); // once it is on show
  };

  const backToList = () => {
    setFront(-1);
    document.getElementById('projects')?.scrollIntoView();
    drawer.current?.querySelectorAll<HTMLElement>('.tab')[front]?.focus({ preventScroll: true });
  };

  const pressDrawer = () => {
    setOut(!out);
    setFront(-1);
    if (!out) document.getElementById('projects')?.scrollIntoView();
  };

  const Icon = out ? FolderOpen : FolderSimple;

  return (
    <div ref={drawer} className={out ? 'drawer out' : 'drawer'} style={{ '--room': `${room}px`, '--cards': projects.length } as React.CSSProperties}>
      <ul id="project-cards" className="folders">
        {projects.map((project, index) => {
          const open = index === front;
          return (
            <li key={project.id} className={open ? 'folder open' : 'folder'} style={{ '--n': index, '--place': placeOf(index), '--down': front >= 0 && index > front ? 1 : 0 } as React.CSSProperties}>
              <button className="tab" onClick={() => press(index)} aria-expanded={open} aria-controls={`project-card-${project.id}`}>
                <img src={project.logo} alt="" width="24" height="24" />{project.name}
              </button>
              <div ref={(element) => { inside.current[index] = element; }} id={`project-card-${project.id}`} className={trying ? 'inside trying' : 'inside'}>
                <div className="card-bar">
                  <button className="round" onClick={backToList} aria-label="Back to all projects"><ArrowLeft size={20} weight="bold" aria-hidden="true" /></button>
                  <div className="switch" role="group" aria-label={project.name}>
                    <button aria-pressed={!trying} onClick={() => setTrying(false)}>About</button>
                    <button aria-pressed={trying} onClick={() => setTrying(true)}>Try it</button>
                  </div>
                </div>
                {project.text}
                {seen.includes(index) && project.demo}
              </div>
            </li>
          );
        })}
      </ul>
      <button className="drawer-front" onClick={pressDrawer} aria-expanded={out} aria-controls="project-cards">
        <Icon size={28} weight="duotone" aria-hidden="true" />My projects<CaretDown className="caret" size={20} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}
