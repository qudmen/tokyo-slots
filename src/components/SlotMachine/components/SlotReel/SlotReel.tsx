import type { CSSProperties } from "react";
import { slotSymbols, type SlotSymbolId } from "../../../../game/slotSymbols";
import "./SlotReel.css";

type SlotReelProps = {
  index: number;
  left: string;
  isSpinning: boolean;
  symbolId: SlotSymbolId;
};

const initialSymbolIds: SlotSymbolId[] = [
  "seven",
  "cherry",
  "lemon",
  "orange",
];

export function SlotReel({
  index,
  left,
  isSpinning,
  symbolId,
}: SlotReelProps) {
  const selectedSymbolIndex = slotSymbols.findIndex(
    (symbol) => symbol.id === symbolId,
  );
  const spinningSymbols = Array.from(
    { length: 8 },
    (_, symbolIndex) =>
      slotSymbols[(symbolIndex + index - 1) % slotSymbols.length],
  );
  const reelSymbols = isSpinning
    ? [...spinningSymbols, slotSymbols[selectedSymbolIndex]]
    : [
        slotSymbols[selectedSymbolIndex],
        ...initialSymbolIds.map(
          (initialId) =>
            slotSymbols.find((symbol) => symbol.id === initialId) ??
            slotSymbols[0],
        ),
        slotSymbols[(selectedSymbolIndex + 1) % slotSymbols.length],
        slotSymbols[(selectedSymbolIndex + 2) % slotSymbols.length],
        slotSymbols[(selectedSymbolIndex + 3) % slotSymbols.length],
        slotSymbols[(selectedSymbolIndex + 4) % slotSymbols.length],
      ];
  const reelStyle = {
    left,
    "--reel-spin-duration": `${2.4 + (index - 1) * 0.45}s`,
  } as CSSProperties;

  return (
    <div
      className={`slot-reel${isSpinning ? " slot-reel--spinning" : ""}`}
      style={reelStyle}
      data-reel={index}
      aria-label={`Reel ${index}`}
    >
      <img src="/artwork/slot-reel.png" alt="" draggable={false} />
      <div className="slot-reel__window" aria-hidden="true">
        <div className="slot-reel__strip">
          {reelSymbols.map((symbol, symbolIndex) => (
            <div
              key={`${symbol.id}-${symbolIndex}`}
              className="slot-reel__symbol"
            >
              <img
                src={symbol.image}
                alt=""
                draggable={false}
                title={symbol.name}
              />
            </div>
          ))}
        </div>
      </div>
      <span
        id={`slot-reel-${index}`}
        className="slot-reel__hitbox"
        aria-label={`Reel ${index}`}
      />
    </div>
  );
}