import "./RollingSlots.css";
import { SlotReel } from "../SlotReel/SlotReel";
import type { SlotSymbolId } from "../../../../game/slotSymbols";

const reelPositions = ["9.9%", "29.4%", "48.9%", "68.4%"];

type RollingSlotsProps = {
  isSpinning: boolean;
  symbols: SlotSymbolId[];
};

export function RollingSlots({ isSpinning, symbols }: RollingSlotsProps) {
  function renderReel(left: string, index: number) {
    return (
      <SlotReel
        key={index}
        index={index + 1}
        left={left}
        isSpinning={isSpinning}
        symbolId={symbols[index]}
      />
    );
  }

  return (
    <div className="rolling-slots" aria-label="Slot reels">
      {reelPositions.map(renderReel)}
    </div>
  );
}