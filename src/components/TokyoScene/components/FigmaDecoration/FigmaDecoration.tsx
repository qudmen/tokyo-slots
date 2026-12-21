import "./FigmaDecoration.css";

type FigmaDecorationProps = {
  id: string;
  left: number;
  top: number;
  width: number;
  height: number;
  rotation: number;
};

export function FigmaDecoration({
  id,
  left,
  top,
  width,
  height,
  rotation,
}: FigmaDecorationProps) {
  return (
    <img
      id={`decoration-${id}`}
      data-decoration={id}
      className={`figma-decoration figma-decoration--${id}`}
      src={`/artwork/figma-${id}.svg`}
      alt=""
      draggable={false}
      style={{
        left: `${left}%`,
        top: `${top}%`,
        width: `${width}%`,
        height: `${height}%`,
        transform: `rotate(${rotation}deg) scale(1.5)`,
      }}
    />
  );
}
