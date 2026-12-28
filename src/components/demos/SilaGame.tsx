/** The small Sila game from public/sila, with made-up customers. It loads when the card comes near.
 *  To update it, run `npm run export -- ../Portfolio/public/sila` in the Sila repo. */
export default function SilaGame() {
  return (
    <div className="sila-game">
      <iframe src="/sila/index.html?card" title="Play Sila: call customers before they go quiet" loading="lazy" />
      <p className="note">The customers are made up. The game speeds time up, but the rule is Sila's own: three days without contact and a call is due.</p>
    </div>
  );
}
