/** The small HealthWise game from public/healthwise, about a made-up person. It loads when the card comes near.
 *  To update it, run `npm run export -- ../Portfolio/public/healthwise` in the healthWise repo. */
export default function HealthWiseGame() {
  return (
    <div className="healthwise-game">
      <iframe src="/healthwise/index.html?card" title="Play HealthWise: lower a made-up person's health risk" loading="lazy" />
      <p className="note">Sam is made up. The scoring is published and real. Not medical advice.</p>
    </div>
  );
}
