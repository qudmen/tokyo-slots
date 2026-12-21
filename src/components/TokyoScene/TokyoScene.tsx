import "./TokyoScene.css";
import { FigmaDecoration } from "./components/FigmaDecoration/FigmaDecoration";

const decorations = [
  { id: "crab", left: 0.6, top: 21.8, width: 4.5, height: 6.9, rotation: 28 },
  { id: "coin-left", left: 8.6, top: 37.1, width: 2.4, height: 3.7, rotation: -16 },
  { id: "cherry", left: -0.5, top: 53.4, width: 3.1, height: 5.6, rotation: -8 },
  { id: "seven-left", left: 23.1, top: 63.9, width: 2, height: 5.2, rotation: 18 },
  { id: "coin-center", left: 28.3, top: 63.7, width: 2.6, height: 4.4, rotation: -18 },
  { id: "coin-top-right", left: 97.5, top: 18.8, width: 2.1, height: 3.5, rotation: -16 },
  { id: "mascot-coin", left: 3.8, top: 71.1, width: 5.9, height: 9.8, rotation: -10 },
  { id: "coin-right", left: 94, top: 67.2, width: 4.4, height: 7.8, rotation: -24 },
  { id: "lemon", left: 81.1, top: 74.4, width: 4, height: 5.9, rotation: 12 },
  { id: "seven-right", left: 93.8, top: 75.1, width: 4, height: 6.4, rotation: -16 },
  { id: "crystal", left: 96, top: 39, width: 4.5, height: 7.2, rotation: 10 },
] as const;

function renderDecoration(decoration: (typeof decorations)[number]) {
  return <FigmaDecoration key={decoration.id} {...decoration} />;
}

function FloatingDecor() {
  return (
    <div className="floating-decor">
      {decorations.map(renderDecoration)}
    </div>
  );
}

export function TokyoScene() {
  return (
    <div className="scene" aria-hidden="true">
      <img className="cream-sky" src="/artwork/cream-sky.png" alt="" draggable={false} />
      <img className="tokyo-city" src="/artwork/tokyo-city.svg" alt="" draggable={false} />
      <img className="cloud-bank" src="/artwork/clouds.svg" alt="" draggable={false} />
      <FloatingDecor />
    </div>
  );
}
