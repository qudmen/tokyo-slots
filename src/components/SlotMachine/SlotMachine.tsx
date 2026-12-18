import "./SlotMachine.css";
import { RollingSlots } from "./components/RollingSlots/RollingSlots";
import { SlotLever } from "./components/SlotLever/SlotLever";
import type { SlotSymbolId } from "../../game/slotSymbols";

type SlotMachineProps = {
  isSpinning: boolean;
  symbols: SlotSymbolId[];
};

export function SlotMachine({ isSpinning, symbols }: SlotMachineProps) {
  return (
    <section className="slot-machine" aria-label="Slot machine">
      <img
        className="slot-machine__body"
        src="/artwork/slot-machine-body.svg"
        alt=""
        draggable="false"
      />
      <RollingSlots isSpinning={isSpinning} symbols={symbols} />
      <SlotLever isSpinning={isSpinning} />
    </section>
  );
}