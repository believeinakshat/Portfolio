import { useEffect, useRef, useState } from 'react';
import { DotsThreeOutline, DownloadSimple, EnvelopeSimple, Flask, House, Lightbulb, Medal, Path, SuitcaseRolling, Toolbox, UserCircle } from '@phosphor-icons/react';
import { useActiveSection } from '../../hooks/useActiveSection';
import { HandleLogo } from './Logo';
import { ThemeButton } from './ThemeButton';

/** The phone menu has room for five, so `wide` items sit behind its More button. */
const items = [
  { id: 'home', text: 'Home', Icon: House, wide: true },
  { id: 'journey', text: 'Journey', Icon: Path },
  { id: 'bookmag', text: 'BookMAG', Icon: SuitcaseRolling },
  { id: 'projects', text: 'Projects', Icon: Flask },
  { id: 'skills', text: 'Skills', Icon: Toolbox, wide: true },
  { id: 'credentials', text: 'Research', Icon: Medal, wide: true },
  { id: 'contact', text: 'Contact', Icon: EnvelopeSimple },
];
const ids = items.map((item) => item.id);

export default function Header() {
  const active = useActiveSection(ids);
  const [more, setMore] = useState(false);
  const menu = useRef<HTMLElement>(null);
  const inMore = active !== 'home' && items.some((item) => item.wide && item.id === active);

  useEffect(() => {
    if (!more) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMore(false);
      menu.current?.querySelector('button')?.focus();
    };
    const onDown = (event: PointerEvent) => !menu.current?.contains(event.target as Node) && setMore(false);
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [more]);

  return (
    <>
      <a className="brand" href="#home" aria-label="Akshat Sharma, back to the top"><HandleLogo /></a>
      <nav className="menu" aria-label="Sections" ref={menu}>
        {items.map(({ id, text, Icon, wide }) => (
          <a key={id} href={`#${id}`} className={wide ? 'wide' : undefined} aria-current={active === id ? 'true' : undefined}>
            <Icon size={22} weight={active === id ? 'fill' : 'duotone'} aria-hidden="true" />{text}
          </a>
        ))}
        <button className="more" aria-expanded={more} aria-controls="more-links" data-here={inMore || undefined} onClick={() => setMore(!more)}>
          <DotsThreeOutline size={22} weight={more || inMore ? 'fill' : 'duotone'} aria-hidden="true" />More
        </button>
        <div id="more-links" className="more-links" hidden={!more} onClick={() => setMore(false)}>
          {items.filter((item) => item.wide).map(({ id, text, Icon }) => (
            <a key={id} href={`#${id}`} aria-current={active === id ? 'true' : undefined}><Icon size={22} weight="duotone" aria-hidden="true" />{text}</a>
          ))}
          <a href="#about"><UserCircle size={22} weight="duotone" aria-hidden="true" />About me</a>
          <a href="/cv/Akshat-Sharma-CV.pdf" download><DownloadSimple size={22} weight="duotone" aria-hidden="true" />Download CV</a>
        </div>
      </nav>
      <a className="made-link" href="/made/index.html" aria-label="How it was made" title="How it was made"><Lightbulb size={24} weight="duotone" aria-hidden="true" /></a>
      <ThemeButton />
    </>
  );
}
