import { useState } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, RotateCcw } from "lucide-react";
import type { EarthMission } from "@/data/earthExpedition";
import { IslandLandscape, WorldAtlas } from "./EarthArtwork";

interface ActivityProps {
  mission: EarthMission;
  disabled: boolean;
  selected: string;
  onResult: (correct: boolean, selected: string) => void;
}

function CompassTrail({ mission, disabled, onResult }: ActivityProps & { mission: Extract<EarthMission, { kind: "compass" }> }) {
  const size = mission.gridSize ?? 5;
  const start = mission.start ?? [2, 2];
  const route = mission.route ?? [{ position: mission.destination, instruction: mission.prompt }];
  const [position, setPosition] = useState<readonly [number, number]>(disabled ? mission.destination : start);
  const [trail, setTrail] = useState<number[]>([start[1] * size + start[0]]);
  const [stage, setStage] = useState(disabled ? route.length : 0);
  const target = route[Math.min(stage, route.length - 1)].position;
  const move = (dx: number, dy: number) => {
    if (disabled || stage >= route.length) return;
    const next = [position[0] + dx, position[1] + dy] as const;
    if (next.some(value => value < 0 || value >= size)) return;
    const distance = (point: readonly [number, number]) => Math.abs(point[0] - target[0]) + Math.abs(point[1] - target[1]);
    if (distance(next) > distance(position)) onResult(false, "off-route");
    setPosition(next);
    setTrail(cells => [...new Set([...cells, next[1] * size + next[0]])]);
    if (next[0] === target[0] && next[1] === target[1]) {
      setStage(current => current + 1);
      if (stage === route.length - 1) onResult(true, "arrived");
    }
  };
  return (
    <div className="earth-compass-activity" tabIndex={0} role="group" aria-label="Карта за движење со компас"
      onKeyDown={event => {
        const moves: Record<string, [number, number]> = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] };
        if (moves[event.key]) { event.preventDefault(); move(...moves[event.key]); }
      }}>
      <ol className="game-route-steps" aria-label="Делници на патеката">{route.map((step, index) => {
        const previous = index === 0 ? start : route[index - 1].position;
        const dx = step.position[0] - previous[0];
        const dy = step.position[1] - previous[1];
        return <li key={index} className={index < stage ? "is-done" : index === stage ? "is-current" : ""} aria-current={index === stage ? "step" : undefined} aria-label={`${index + 1}. ${step.instruction}${index < stage ? " — завршено" : ""}`}><span>{index < stage ? <Check aria-hidden="true" /> : index + 1}</span><span className="game-route-full">{step.instruction}</span><b className="game-route-short" aria-hidden="true">{Math.abs(dx || dy)} {dx > 0 ? "→" : dx < 0 ? "←" : dy > 0 ? "↓" : "↑"}</b></li>;
      })}</ol>
      <p className="earth-north-label">↑ СЕВЕР</p>
      <div className="earth-trail-grid" style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))`, gridTemplateRows: `repeat(${size}, minmax(0, 1fr))` }} role="img" aria-label={`Карта ${size} на ${size}. Истражувачот е во колона ${position[0] + 1}, ред ${position[1] + 1}. Следна станица: колона ${target[0] + 1}, ред ${target[1] + 1}. Редовите се бројат од север кон југ.`}>
        {Array.from({ length: size * size }, (_, index) => {
          const x = index % size;
          const y = Math.floor(index / size);
          const isPlayer = x === position[0] && y === position[1];
          const isTarget = x === target[0] && y === target[1];
          const landmark = x === start[0] && y === start[1] ? "⛺" : index % 11 === 2 ? "⛰️" : index % 9 === 5 ? "🌲" : "";
          return <div key={index} aria-hidden="true" className={`earth-trail-cell ${trail.includes(index) ? "is-visited" : ""} ${isTarget ? "is-destination" : ""}`}>
            {isPlayer ? <span className="earth-player">🎒</span> : <span>{landmark || (trail.includes(index) ? "·" : "")}</span>}
            {isTarget && <span className="earth-destination-flag">🚩</span>}
          </div>;
        })}
      </div>
      <div className="earth-trail-legend"><span>⛺ Камп</span><span>🎒 Ти си тука</span><span>🚩 Следна станица</span></div>
      <p className="game-position" role="status" aria-live="polite">Колона {position[0] + 1}, ред {position[1] + 1} · {Math.min(stage, route.length)} / {route.length} делници</p>
      <div className="earth-direction-pad" aria-label="Насоки за движење">
        <button type="button" aria-label="Оди на север" className="earth-go-north" disabled={disabled || position[1] === 0} onClick={() => move(0, -1)}><ArrowUp /><span>Север</span></button>
        <button type="button" aria-label="Оди на запад" className="earth-go-west" disabled={disabled || position[0] === 0} onClick={() => move(-1, 0)}><ArrowLeft /><span>Запад</span></button>
        <span className="earth-pad-center" aria-hidden="true">🧭</span>
        <button type="button" aria-label="Оди на исток" className="earth-go-east" disabled={disabled || position[0] === size - 1} onClick={() => move(1, 0)}><ArrowRight /><span>Исток</span></button>
        <button type="button" aria-label="Оди на југ" className="earth-go-south" disabled={disabled || position[1] === size - 1} onClick={() => move(0, 1)}><ArrowDown /><span>Југ</span></button>
      </div>
      <button type="button" className="game-reset-trail" aria-label="Повторно од кампот" disabled={disabled} onClick={() => { setPosition(start); setTrail([start[1] * size + start[0]]); setStage(0); onResult(false, "restart"); }}><RotateCcw aria-hidden="true" /><span>Од кампот</span></button>
      <p className="earth-map-caption">Кликни на насоките. Можеш и со стрелките на тастатурата кога картата е избрана.</p>
    </div>
  );
}

export default function MissionActivity(props: ActivityProps) {
  const { mission, disabled, selected, onResult } = props;
  if (mission.kind === "atlas") return <WorldAtlas disabled={disabled} selected={selected} onPick={id => onResult(id === mission.answer, id)} />;
  if (mission.kind === "terrain") return <IslandLandscape disabled={disabled} selected={selected} onPick={id => onResult(id === mission.answer, id)} />;
  if (mission.kind === "compass") return <CompassTrail {...props} mission={mission} />;
  return null;
}
