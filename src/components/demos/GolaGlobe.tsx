/** The small Gola from public/gola. It stops drawing while the card is shut.
 *  To update it, run `npm run export -- ../Portfolio/public/gola` in the Gola repo. */
export default function GolaGlobe() {
  return (
    <div className="gola-globe">
      <iframe src="/gola/index.html?card" title="Gola: a glowing globe you can spin" loading="lazy" />
      <p className="note">Drag to spin it, then try the others. The real planets are in the full version.</p>
    </div>
  );
}
