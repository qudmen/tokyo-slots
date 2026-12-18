import "./BalanceDisplay.css";

type BalanceDisplayProps = {
  value?: string;
};

export function BalanceDisplay({ value = "999 999.99" }: BalanceDisplayProps) {
  const decimalIndex = value.lastIndexOf(".");
  const wholeValue =
    decimalIndex === -1 ? value : value.slice(0, decimalIndex);
  const fractionalValue =
    decimalIndex === -1 ? "" : value.slice(decimalIndex);

  return (
    <section className="balance-display" aria-label="Balance display">
      <img
        className="balance-display__panel"
        src="/artwork/figma-balance-panel.svg"
        alt=""
        draggable={false}
      />
      <strong className="balance-display__label">Balance</strong>
      <div className="balance-display__value">
        <img
          className="balance-display__token"
          src="/artwork/figma-token.svg"
          alt=""
          draggable={false}
        />
        <span className="balance-display__amount">
          <span>{wholeValue}</span>
          {fractionalValue && (
            <span className="balance-display__fraction">{fractionalValue}</span>
          )}
        </span>
      </div>
      <span id="balance-display" className="balance-display__hitbox" aria-hidden="true" />
    </section>
  );
}


