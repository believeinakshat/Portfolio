/** The Nasdock game from public/nasdock, with invented companies. It loads when the card comes near.
 *  To update it, run `python -m nasdock.sample ../Portfolio/public/nasdock` in the Nasdock repo. */
export default function NasdockGame() {
  return (
    <div className="nasdock-game">
      <iframe src="/nasdock/index.html?card" title="Play NasDock: guess where a made-up stock goes next" loading="lazy" />
      <p className="note">Made-up companies and simulated prices, with chances from the real model. Not investment advice.</p>
    </div>
  );
}
