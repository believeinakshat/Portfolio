import { useEffect, useState } from 'react';

const query = '(max-width: 860px)'; // the width where the menu moves to the bottom

export const isPhone = () => window.matchMedia(query).matches;

export function usePhone() {
  const [phone, setPhone] = useState(isPhone);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setPhone(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return phone;
}
