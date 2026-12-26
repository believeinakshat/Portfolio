/** The real AIRS game from public/airs, in its compact layout. It loads when the card comes near. */
export default function AirsGame() {
  return (
    <div className="airs-game">
      <iframe src="/airs/index.html?card" title="Play AIRS: spot the network attacks" loading="lazy" />
      <p className="note">Real test connections and saved answers from the model. Nothing is really blocked.</p>
    </div>
  );
}
