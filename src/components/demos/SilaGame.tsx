/** The small Sila game from public/sila, with made-up customers. It loads when the card comes near.
 *  To update it, run `npm run export -- ../Portfolio/public/sila` in the Sila repo. */
export default function SilaGame() {
  return (
    <div className="sila-game">
      <iframe src="/sila/index.html?card" title="Play Sila: call customers before they go quiet" loading="lazy" />
      <p className="note">These customers are made up, and the days go by fast. The rule is real though: in Sila, three days without contact means it's time to call.</p>
    </div>
  );
}
