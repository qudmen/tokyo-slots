import "./WinCelebration.css";

type CelebrationResult = "win" | "lose" | null;

type WinPopupProps = {
  result: CelebrationResult;
  isVisible: boolean;
  payout: string;
};

type WinBackdropProps = {
  result: CelebrationResult;
  isVisible: boolean;
};

export function WinBackdrop({ result, isVisible }: WinBackdropProps) {
  return (
    <div
      className={`win-backdrop${result ? ` win-backdrop--${result}` : ""}${isVisible ? " win-backdrop--visible" : ""}`}
      aria-hidden="true"
    >
      <img
        className="win-backdrop__color"
        src={result === "lose" ? "/artwork/lose-bg.png" : "/artwork/win-bg.png"}
        alt=""
      />
      {result === "win" && (
        <img
          className="win-backdrop__rays"
          src="/artwork/win-effect.png"
          alt=""
        />
      )}
    </div>
  );
}

export function WinPopup({ result, isVisible, payout }: WinPopupProps) {
  const isLose = result === "lose";
  const variant = result ?? "win";

  return (
    <div
      className={`win-popup win-popup--${variant}${isVisible ? " win-popup--visible" : ""}`}
      aria-hidden={!isVisible}
      aria-live="polite"
    >
      <img
        className="win-popup__panel"
        src={isLose ? "/artwork/lose-block.svg" : "/artwork/win-block.svg"}
        alt=""
      />
      {!isLose && (
        <img
          className="win-popup__emotion"
          src="/artwork/win-emotion.svg"
          alt=""
        />
      )}
      <strong className="win-popup__title">
        {isLose ? (
          <>
            You <span className="win-popup__title-lose">lose</span>
          </>
        ) : (
          "You win!!!"
        )}
      </strong>
      <div className="win-popup__payout">
        <img className="win-popup__token" src="/artwork/figma-token.svg" alt="" />
        <span
          className={`win-popup__payout-amount${isLose ? " win-popup__payout-amount--lose" : ""}`}
        >
          {isLose ? "-" : "+"}
          {payout}
        </span>
      </div>
    </div>
  );
}
