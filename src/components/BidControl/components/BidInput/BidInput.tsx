import "./BidInput.css";
import { type ChangeEvent } from "react";

type BidInputProps = {
  value: string;
  error?: string;
  onChange: (value: string) => void;
};

export function BidInput({ value, error, onChange }: BidInputProps) {
  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const rawValue = event.currentTarget.value.replace(/,/g, ".");
    const cursorPosition = event.currentTarget.selectionStart ?? rawValue.length;
    let filteredValue = "";
    let hasDecimalPoint = false;
    let filteredCursorPosition = 0;

    for (let index = 0; index < rawValue.length; index += 1) {
      const character = rawValue[index];
      const isDigit = character >= "0" && character <= "9";
      const isFirstDecimalPoint = character === "." && !hasDecimalPoint;

      if (isDigit || isFirstDecimalPoint) {
        filteredValue += character;
        if (isFirstDecimalPoint) {
          hasDecimalPoint = true;
        }
        if (index < cursorPosition) {
          filteredCursorPosition += 1;
        }
      }
    }

    const input = event.currentTarget;
    onChange(filteredValue);

    if (filteredValue !== rawValue) {
      function restoreCursorPosition() {
        input.setSelectionRange(filteredCursorPosition, filteredCursorPosition);
      }

      requestAnimationFrame(restoreCursorPosition);
    }
  }

  return (
    <label id="bid-input" className="bid-input" aria-label="Bet amount">
      <img
        className="bid-input__surface"
        src="/artwork/bid-control.svg"
        alt=""
        draggable={false}
      />
      <img
        className="bid-input__token"
        src="/artwork/figma-token.svg"
        alt=""
        draggable={false}
      />
      <input
        id="bid-input-field"
        className="bid-input__amount"
        type="text"
        inputMode="decimal"
        value={value}
        onChange={handleChange}
        aria-label="Bet amount"
        aria-invalid={Boolean(error)}
        aria-describedby={error ? "bid-control-error" : undefined}
        autoComplete="off"
        spellCheck={false}
      />
    </label>
  );
}


