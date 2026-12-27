import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { ArrowRight, Hammer, Lightbulb, LockKey, LockKeyOpen } from '@phosphor-icons/react';
import CipherDemo from './CipherDemo';

type Sealed = { iv: Uint8Array<ArrayBuffer>; data: ArrayBuffer };
const words = new TextEncoder();
const toBase64 = (data: ArrayBuffer) => btoa(Array.from(new Uint8Array(data), (byte) => String.fromCharCode(byte)).join(''));
const seal = async (key: CryptoKey, text: string): Promise<Sealed> => {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  return { iv, data: await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, words.encode(text)) };
};
/** The message, or null when the key is wrong. AES-GCM refuses a wrong key by itself. */
const open = (key: CryptoKey, { iv, data }: Sealed) =>
  crypto.subtle.decrypt({ name: 'AES-GCM', iv }, key, data).then((plain) => new TextDecoder().decode(plain), () => null);
const salt = words.encode('gola-nebula-airs');
const keyFrom = async (password: string) => {
  const base = await crypto.subtle.importKey('raw', words.encode(password), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: 100_000 }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
};

const FIRST = btoa('You just undid a costume, not a lock.');
const nope = ['Nope. Think lazier.', 'Not that one. Somebody was in a hurry.', "Still no. Try counting."];

function First({ onOpen }: { onOpen: () => void }) {
  const [shown, setShown] = useState('');
  return (
    <>
      <p>This is Base64, like the original app used. It looks secret. Is it?</p>
      <p className="sealed">{shown || FIRST}</p>
      <p className="said" role="status">{shown && 'No password, no effort. Base64 hides a message. It never locks it.'}</p>
      {!shown && <button className="opens" onClick={() => { setShown(atob(FIRST)); onOpen(); }}><LockKeyOpen size={21} weight="duotone" aria-hidden="true" />Just open it</button>}
    </>
  );
}

function Second({ onOpen }: { onOpen: () => void }) {
  const sealed = useRef<Sealed | null>(null);
  const [text, setText] = useState('');
  const [guess, setGuess] = useState('');
  const [tries, setTries] = useState(0);
  const [said, setSaid] = useState('');
  const [done, setDone] = useState(false);
  useEffect(() => {
    let here = true;
    keyFrom('1234').then((key) => seal(key, 'Strong lock. Terrible password.')).then((made) => {
      if (!here) return;
      sealed.current = made;
      setText(toBase64(made.data));
    });
    return () => { here = false; };
  }, []);

  const attempt = async (event: FormEvent) => {
    event.preventDefault();
    if (!sealed.current) return;
    if (!/^\d{4}$/.test(guess)) { setSaid('It needs four digits.'); return; }
    const message = await open(await keyFrom(guess), sealed.current);
    if (message === null) {
      setSaid(nope[Math.min(tries, nope.length - 1)]);
      setTries(tries + 1);
      setGuess('');
      return;
    }
    setText(message);
    setSaid('Yes, really. The original app gave everyone this same password.');
    setDone(true);
    onOpen();
  };

  return (
    <>
      <p>Real AES this time, so the lock is solid. The password is four digits, and not very good ones.</p>
      <p className="sealed">{text || 'Locking…'}</p>
      <p className="said" id="guess-said" role="status">{said}</p>
      {!done && (
        <form className="guess" onSubmit={attempt}>
          <label htmlFor="guess">Your guess</label>
          <input id="guess" inputMode="numeric" autoComplete="off" maxLength={4} value={guess} aria-describedby="guess-said" onChange={(event) => setGuess(event.target.value.replace(/\D/g, ''))} />
          <button className="opens">Try it</button>
        </form>
      )}
    </>
  );
}

function Third({ onOpen }: { onOpen: () => void }) {
  const sealed = useRef<Sealed | null>(null);
  const running = useRef(false);
  const [text, setText] = useState('');
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);
  const [zeros, setZeros] = useState(0);
  useEffect(() => {
    let here = true;
    // The key is never kept, so nobody can open this one. Not even this page.
    crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']).then((key) => seal(key, 'Nobody will ever read this. Sorry.')).then((made) => {
      if (!here) return;
      sealed.current = made;
      setText(toBase64(made.data));
    });
    return () => { here = false; running.current = false; };
  }, []);

  const force = async () => {
    const target = sealed.current;
    if (!target || running.current) return;
    running.current = true;
    setBusy(true);
    setCount(0);
    const start = performance.now();
    let tried = 0;
    while (running.current && performance.now() - start < 3000) {
      await Promise.all(Array.from({ length: 100 }, async () => {
        const key = await crypto.subtle.importKey('raw', crypto.getRandomValues(new Uint8Array(32)), 'AES-GCM', false, ['decrypt']);
        return open(key, target);
      }));
      tried += 100;
      setCount(tried);
      await new Promise(requestAnimationFrame); // let the page draw
    }
    if (!running.current) return;
    running.current = false;
    const perYear = (tried / ((performance.now() - start) / 1000)) * 31_557_600;
    setZeros(Math.floor(255 * Math.log10(2) - Math.log10(perYear))); // on average, half of all 2^256 keys
    setBusy(false);
    onOpen();
  };

  return (
    <>
      <p>AES again, with a random key. I made the key just now and threw it away. Let your computer guess for three seconds.</p>
      <p className="sealed">{text || 'Locking…'}</p>
      {count > 0 && <p className="tried"><strong>{count.toLocaleString('en')}</strong> keys tried{busy ? '…' : ', none of them right.'}</p>}
      <p className="said" role="status">{zeros > 0 && !busy && `At this speed, finding the key would take about 1 followed by ${zeros} zeros. In years. That's a lock.`}</p>
      <button className="opens" disabled={busy} onClick={force}><Hammer size={21} weight="duotone" aria-hidden="true" />{busy ? 'Guessing…' : zeros ? 'Guess again' : 'Start guessing'}</button>
    </>
  );
}

const locks = [
  { name: 'The costume', Lock: First, hints: ['See the == at the end? Base64 often leaves that behind.', 'There is no password. Press the green button.'] },
  { name: 'The lazy password', Lock: Second, hints: ["It's on every list of the world's worst passwords.", 'Count out loud. Stop at four.', "Fine. It's 1234."] },
  { name: 'The real one', Lock: Third, hints: ['All you can do is guess the key. Press the green button.', "There's no trick to this one. That's what makes it a good lock."] },
];

function Game({ onOwn }: { onOwn: () => void }) {
  const [at, setAt] = useState(0);
  const [open, setOpen] = useState(false);
  const title = useRef<HTMLHeadingElement>(null);
  const [hint, setHint] = useState(0);
  const { name, Lock, hints } = locks[at];
  const last = at === locks.length - 1;
  const go = (next: number) => { setAt(next); setOpen(false); setHint(0); title.current?.focus({ preventScroll: true }); };

  return (
    <>
      <p className="muted progress">
        {locks.map((lock, i) => (i < at || (i === at && open && !last)
          ? <LockKeyOpen key={lock.name} className="opened" size={26} weight="fill" aria-hidden="true" />
          : <LockKey key={lock.name} className={i > at ? 'shut later' : 'shut'} size={26} weight="fill" aria-hidden="true" />))}
        Lock {at + 1} of {locks.length}
      </p>
      <h4 className="ask" ref={title} tabIndex={-1}>{name}</h4>
      <Lock key={at} onOpen={() => setOpen(true)} />
      <p className="hint" role="status">{hint > 0 && !open && <><strong>Hint {hint} of {hints.length}:</strong> {hints[hint - 1]}</>}</p>
      {!open && hint < hints.length && (
        <button onClick={() => setHint(hint + 1)}><Lightbulb size={21} weight="duotone" aria-hidden="true" />{hint ? 'Another hint' : 'Give me a hint'}</button>
      )}
      {open && (
        <div className="row after">
          {last ? <><button className="locks" onClick={onOwn}>Lock my own message</button><button className="resets" onClick={() => go(0)}>Play again</button></>
            : <button onClick={() => go(at + 1)}>Next lock<ArrowRight size={20} weight="bold" aria-hidden="true" /></button>}
        </div>
      )}
    </>
  );
}

/** Three locked messages, each harder to open than the last: hiding, a weak password, then real encryption. */
export default function BreakIt() {
  const [own, setOwn] = useState(false);
  const safe = Boolean(window.crypto?.subtle); // browsers only offer encryption on secure pages
  return (
    <div className="demo break-it" id="break-it">
      <div className="row" role="group" aria-label="What to do">
        <button aria-pressed={!own} onClick={() => setOwn(false)}>Break a lock</button>
        <button aria-pressed={own} onClick={() => setOwn(true)}>Lock my own</button>
      </div>
      {own ? <CipherDemo /> : safe ? <Game onOwn={() => setOwn(true)} /> : <p>This game needs a secure (https) page.</p>}
      <p className="note">It all runs in your browser. Nothing is sent anywhere. This is new code, not the original Python app.</p>
    </div>
  );
}
