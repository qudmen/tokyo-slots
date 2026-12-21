import "./SlotLever.css";

type SlotLeverProps = {
  isSpinning: boolean;
};

export function SlotLever({ isSpinning }: SlotLeverProps) {
  return (
    <div
      className={`slot-lever${isSpinning ? " slot-lever--lowered" : ""}`}
      aria-label="Slot machine lever"
    >
      <img
        className="slot-lever__part slot-lever__support"
        src="/artwork/slot-lever-support.svg"
        alt=""
        draggable={false}
      />
      <div className="slot-lever__handle" aria-hidden="true">
        <img
          className="slot-lever__part slot-lever__shaft"
          src="/artwork/slot-lever-shaft.svg"
          alt=""
          draggable={false}
        />
        <img
          className="slot-lever__part slot-lever__knob"
          src="/artwork/slot-lever-knob.svg"
          alt=""
          draggable={false}
        />
      </div>
      <img
        className="slot-lever__part slot-lever__housing"
        src="/artwork/slot-lever-housing.svg"
        alt=""
        draggable={false}
      />
      <span
        id="slot-lever"
        className="slot-lever__hitbox"
        aria-label="Slot machine lever"
      />
    </div>
  );
}