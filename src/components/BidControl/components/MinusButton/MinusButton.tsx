import "./MinusButton.css";

type MinusButtonProps = {
  onClick: () => void;
};

export function MinusButton({ onClick }: MinusButtonProps) {
  return (
    <button
      className="bet-adjust bet-adjust-minus"
      type="button"
      aria-label="Decrease bet"
      onClick={onClick}
    >
      <img
        className="bet-adjust__normal"
        src="/artwork/bet-button.svg"
        alt=""
        draggable={false}
      />
      <img
        className="bet-adjust__pressed-surface"
        src="/artwork/bet-button-pressed.svg"
        alt=""
        draggable={false}
      />
      <svg
        className="bet-adjust__mark"
        viewBox="567 523 64 66"
        aria-hidden="true"
      >
        <path
          d="M595.514 553.141C595.198 553.141 594.964 553.074 594.814 552.941C594.681 552.791 594.614 552.558 594.614 552.241V548.891C594.614 548.574 594.681 548.349 594.814 548.216C594.964 548.066 595.198 547.991 595.514 547.991H602.214C602.531 547.991 602.756 548.066 602.889 548.216C603.039 548.349 603.114 548.574 603.114 548.891V552.241C603.114 552.558 603.039 552.791 602.889 552.941C602.756 553.074 602.531 553.141 602.214 553.141H595.514Z"
          fill="#341D1A"
        />
      </svg>
    </button>
  );
}