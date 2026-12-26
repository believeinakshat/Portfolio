import { EnvelopeSimple, Flask, House, Medal, MoonStars, Path, SuitcaseRolling, Sun, Toolbox } from '@phosphor-icons/react';
import { useActiveSection } from '../../hooks/useActiveSection';
import { useTheme } from '../../hooks/useTheme';
import { HandleLogo } from './Logo';

/** `wide` items are left out of the phone menu, which has room for five. */
const items = [
  { id: 'home', text: 'Home', Icon: House },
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
  const { theme, toggle } = useTheme();

  return (
    <>
      <a className="brand" href="#home" aria-label="Akshat Sharma, back to the top"><HandleLogo /></a>
      <nav className="menu" aria-label="Sections">
        {items.map(({ id, text, Icon, wide }) => (
          <a key={id} href={`#${id}`} className={wide ? 'wide' : undefined} aria-current={active === id ? 'true' : undefined}>
            <Icon size={22} weight={active === id ? 'fill' : 'duotone'} aria-hidden="true" />{text}
          </a>
        ))}
      </nav>
      <button className="theme" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
        {theme === 'dark' ? <Sun size={24} weight="duotone" /> : <MoonStars size={24} weight="duotone" />}
      </button>
    </>
  );
}
