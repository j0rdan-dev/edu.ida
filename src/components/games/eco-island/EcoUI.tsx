import { useId, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookOpen, Check, Lightbulb, X, ZoomIn, ZoomOut } from "lucide-react";
import { ecoTopics, type EcoTopicId } from "@/data/ecoIsland";
import { useEcoTime } from "./EcoMotion";

export function EcoPopup({ title, label, trigger, children, className = "eco-icon" }: { title: string; label: string; trigger: ReactNode; children: ReactNode; className?: string }) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="eco-overlay" /><Dialog.Content className="eco-popup" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="eco-icon" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="eco-popup-body">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function EcoScene({ label, children, interactive = false }: { label: string; children: ReactNode; interactive?: boolean }) {
  const time = useEcoTime();
  return <svg className="eco-scene" viewBox="0 0 800 450" role={interactive ? "group" : "img"} aria-label={label} data-scene-time={time.toFixed(2)}><title>{label}</title><rect width="800" height="450" rx="20" fill="#e9f8f7" />{children}</svg>;
}
export function EcoTouch({ label, x, y, width = 130, height = 130, selected = false, children, onSelect }: { label: string; x: number; y: number; width?: number; height?: number; selected?: boolean; children?: ReactNode; onSelect: () => void }) {
  return <g className="eco-scene-choice" role="button" tabIndex={0} aria-label={label} aria-pressed={selected} onClick={onSelect} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } }}>{children}<rect className="eco-touch-area" x={x} y={y} width={width} height={height} rx="16" /></g>;
}
export function EcoChoices<T extends string>({ label, items, value, onChange, columns }: { label: string; items: readonly { id: T; name: string }[]; value: T; onChange: (value: T) => void; columns?: 2 | 3 }) {
  const id = useId(), root = useRef<HTMLDivElement>(null), dense = items.length > 3;
  const select = (item: T, input: HTMLInputElement) => { onChange(item); if (root.current && root.current.scrollWidth > root.current.clientWidth) input.parentElement?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "instant" }); };
  return <div className={`eco-choice-wrap${dense ? " eco-dense" : ""}`}><span className="eco-swipe" aria-hidden="true">Лизгај за избор</span><div ref={root} className={`eco-choices${dense ? " eco-choice-grid" : ""}${columns === 3 ? " eco-three-columns" : ""}`} role="radiogroup" aria-label={label}>{items.map(item => <label key={item.id} className="eco-choice" data-selected={value === item.id}><input type="radio" name={id} value={item.id} checked={value === item.id} onChange={event => select(item.id, event.currentTarget)} onClick={event => { if (value === item.id) select(item.id, event.currentTarget); }} /><span>{item.name}</span></label>)}</div></div>;
}
export function EcoRange({ label, value, onChange, min = 0, max = 100, step = 1, display }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; display?: string }) {
  const id = useId();
  return <div className="eco-range"><label htmlFor={id}>{label}<output htmlFor={id}>{display ?? value}</output></label><input type="range" id={id} aria-label={label} value={value} min={min} max={max} step={step} aria-valuetext={display} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function EcoToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button className="eco-toggle" type="button" aria-pressed={checked} onClick={() => onChange(!checked)}><span aria-hidden="true">{checked ? "✓" : "+"}</span>{label}</button>;
}
function EcoVisual({ children }: { children: ReactNode }) {
  return <Dialog.Root><div className="eco-visual"><div className="eco-scene-viewport">{children}</div><Dialog.Trigger asChild><button className="eco-icon eco-zoom" type="button" aria-label="Зголеми приказ"><ZoomIn aria-hidden="true" /></button></Dialog.Trigger></div><Dialog.Portal><Dialog.Overlay className="eco-overlay" /><Dialog.Content className="eco-popup eco-zoom-popup" aria-describedby={undefined}><header><Dialog.Title>Истражи одблиску</Dialog.Title><Dialog.Close className="eco-icon" aria-label="Намали приказ"><ZoomOut aria-hidden="true" /></Dialog.Close></header><div className="eco-zoom-region" role="region" aria-label="Зголемен приказ со лизгање" tabIndex={0}>{children}</div><p className="eco-zoom-hint">Лизгај за да ги разгледаш деталите. Можеш да ги користиш и стрелките на тастатурата.</p></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function EcoWorkbench({ topic, scene, children, feedback, ready, count, onDiscover }: { topic: EcoTopicId; scene: ReactNode; children: ReactNode; feedback: string; ready: boolean; count?: string; onDiscover: () => void }) {
  const info = ecoTopics.find(item => item.id === topic)!, [saved, setSaved] = useState(false);
  return <div className="eco-workbench"><div className="eco-stage"><EcoVisual>{scene}</EcoVisual></div><div className="eco-controls">{children}<div className="eco-feedback"><p aria-live="polite">{feedback}</p></div><div className="eco-discovery"><EcoPopup title="Откриј ја поврзаноста" label="Дознај повеќе" className="eco-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{feedback}</p><p>{info.explanation}</p><h3>Твоја мисија{count ? ` · ${count}` : ""}</h3><p>{info.task}</p><p>Откритието е изборно. Сите други сцени се секогаш отворени.</p><div className="eco-model-note"><strong>За моделот</strong><p>{info.note}</p></div></EcoPopup><button className="eco-save" type="button" aria-label="Зачувај откритие" disabled={!ready} onClick={() => { onDiscover(); setSaved(true); }}>{saved ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}<span role="status">{saved ? "Зачувано" : "Зачувај"}</span></button></div></div></div>;
}
