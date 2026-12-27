import { MoonStars, Sun } from '@phosphor-icons/react';
import { useTheme } from '../../hooks/useTheme';

export function ThemeButton() {
  const { theme, toggle } = useTheme();
  return (
    <button className="theme" onClick={toggle} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}>
      {theme === 'dark' ? <Sun size={24} weight="duotone" /> : <MoonStars size={24} weight="duotone" />}
    </button>
  );
}
