import "./SpinButton.css";
import { getValidBetCents } from "../../game/bet";
import { useSlotsStore } from "../../Store/slotsStore";

export function SpinButton() {
  const bet = useSlotsStore((state) => state.bet);
  const balanceCents = useSlotsStore((state) => state.balanceCents);
  const phase = useSlotsStore((state) => state.phase);
  const startRound = useSlotsStore((state) => state.startRound);
  const isSpinning = phase === "spinning";
  const isBetValid = getValidBetCents(bet, balanceCents) !== null;
  const image = isSpinning
    ? "/artwork/spin-button-pressed.svg"
    : "/artwork/spin-button.svg";

  return (
    <button
      className="spin-button"
      type="button"
      aria-label="Spin"
      aria-pressed={isSpinning}
      disabled={isSpinning || !isBetValid}
      onClick={startRound}
    >
      <img src={image} alt="" draggable="false" />
    </button>
  );
}