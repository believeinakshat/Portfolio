import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CaretDown, FolderOpen, FolderSimple } from '@phosphor-icons/react';
import { projects } from './list';

/** Which of the three button places a card uses: across and back again. Neighbours differ, so every button stays readable. */
const placeOf = (index: number) => [0, 1, 2, 1][index % 4];

/** The project named in the address, such as #project-airs, or -1. */
const inAddress = () => projects.findIndex((project) => window.location.hash === `#project-${project.id}`);

/**
 * The "My projects" drawer. Closed, it shows only its name. Pressing it brings the cards up, and pressing a card
 * slides the ones in front of it down to show the project with its game.
 */
export function Drawer() {
  const [out, setOut] = useState(() => inAddress() >= 0);
  const [front, setFront] = useState(inAddress); // -1 when every card is shut
  const [seen, setSeen] = useState(() => (front < 0 ? [] : [front])); // a game loads when first shown, then keeps its place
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

  const show = (index: number) => {
    setOut(true);
    setFront(index);
    setSeen((before) => (before.includes(index) ? before : [...before, index]));
  };

  // Links elsewhere on the page can ask for a project.
  useEffect(() => {
    const follow = () => {
      const index = inAddress();
      if (index < 0) return;
      show(index);
      document.getElementById('projects')?.scrollIntoView();
    };
    window.addEventListener('hashchange', follow);
    return () => window.removeEventListener('hashchange', follow);
  }, []);

  // Cards open upwards on the page, so go to the top of the drawer once it is out.
  const press = (index: number) => {
    if (index === front) return setFront(-1);
    show(index);
    drawer.current?.scrollIntoView();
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
              <div ref={(element) => { inside.current[index] = element; }} id={`project-card-${project.id}`} className="inside">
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
