import { EnvelopeSimple, Flask, House, Lightbulb, Medal, Path, SuitcaseRolling, Toolbox } from '@phosphor-icons/react';
import { useActiveSection } from '../../hooks/useActiveSection';
import { HandleLogo } from './Logo';
import { ThemeButton } from './ThemeButton';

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
      <a className="made-link" href="/made/index.html" aria-label="How it was made" title="How it was made"><Lightbulb size={24} weight="duotone" aria-hidden="true" /></a>
      <ThemeButton />
    </>
  );
}
