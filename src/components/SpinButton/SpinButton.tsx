import "./SpinButton.css";

type SpinButtonProps = {
  isSpinning: boolean;
  isDisabled?: boolean;
  onSpin: () => void;
};

export function SpinButton({
  isSpinning,
  isDisabled = false,
  onSpin,
}: SpinButtonProps) {
  const image = isSpinning
    ? "/artwork/spin-button-pressed.svg"
    : "/artwork/spin-button.svg";

  return (
    <button
      className="spin-button"
      type="button"
      aria-label="Spin"
      aria-pressed={isSpinning}
      disabled={isSpinning || isDisabled}
      onClick={onSpin}
    >
      <img src={image} alt="" draggable="false" />
    </button>
  );
}