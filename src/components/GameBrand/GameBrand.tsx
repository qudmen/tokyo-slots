import "./GameBrand.css";

export function GameBrand() {
  return (
    <header className="game-brand" aria-label="Tokyo Slots">
      <img
        className="game-brand__sign"
        src="/artwork/tokyo-slots.svg"
        alt=""
        draggable={false}
      />
      <h1 id="game-brand" className="game-brand__title">
        Tokyo Slots
      </h1>
    </header>
  );
}
