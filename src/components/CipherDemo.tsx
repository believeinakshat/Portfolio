import { useRef, useState } from 'react';
import { LockKey, LockKeyOpen } from '@phosphor-icons/react';

const toBase64 = (bytes: Uint8Array) => btoa(Array.from(bytes, (byte) => String.fromCharCode(byte)).join(''));

export default function CipherDemo() {
  const [text, setText] = useState('Hello from Dubai');
  const [locked, setLocked] = useState<string | null>(null);
  const [error, setError] = useState('');
  const secret = useRef<{ key: CryptoKey; iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer } | null>(null);

  const lock = async () => {
    if (!text.trim()) {
      setError('Enter a message to lock.');
      return;
    }
    if (!window.crypto?.subtle) {
      setError('Encryption needs a secure (https) page.');
      return;
    }
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const data = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, new TextEncoder().encode(text));
    secret.current = { key, iv, data };
    setLocked(toBase64(new Uint8Array(data)));
  };

  const unlock = async () => {
    if (!secret.current) return;
    const { key, iv, data } = secret.current;
    const plain = await crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data);
    setText(new TextDecoder().decode(plain));
    setLocked(null);
  };

  return (
    <div className="demo">
      <label htmlFor="cipher-text">{locked ? 'Locked message' : 'Your message'}</label>
      <textarea
        id="cipher-text"
        rows={3}
        maxLength={140}
        readOnly={locked !== null}
        className={locked ? 'locked' : ''}
        value={locked ?? text}
        aria-describedby="cipher-error"
        onChange={(event) => { setText(event.target.value); setError(''); }}
      />
      <p id="cipher-error" className="error" aria-live="polite">{error}</p>
      <button onClick={locked ? unlock : lock}>{locked ? <LockKeyOpen size={21} weight="duotone" /> : <LockKey size={21} weight="duotone" />}{locked ? 'Unlock message' : 'Lock message'}</button>
      <p className="note">Real AES encryption, running in your browser. Nothing is sent anywhere. This is a web demo of the idea, not the original Python app.</p>
    </div>
  );
}
