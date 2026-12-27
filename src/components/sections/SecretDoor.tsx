import { useEffect, useState } from 'react';

/** The easter egg: touch the star, or the black hole, twice and you land on the same one in Gola. */
export function SecretDoor() {
  const [touched, setTouched] = useState(false);

  useEffect(() => {
    if (!touched) return;
    const timer = setTimeout(() => setTouched(false), 6000);
    return () => clearTimeout(timer);
  }, [touched]);

  const touch = () => {
    if (!touched) {
      setTouched(true);
      return;
    }
    setTouched(false); // so the whisper is gone if they come back
    const globe = document.documentElement.dataset.theme === 'dark' ? 'hole' : 'star';
    window.location.assign(`/gola/index.html#${globe}`);
  };

  return (
    <>
      <button className="secret-door" onClick={touch} aria-label="Touch it" />
      <p className="whisper" role="status">{touched && 'Oh, you found it. Touch it again.'}</p>
    </>
  );
}
