import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookOpen, Check, Lightbulb, X, ZoomIn, ZoomOut } from "lucide-react";
import { lightTopics, type LightTopicId } from "@/data/lightTheatre";
import { useLightTime } from "./LightMotion";

export function LightPopup({ title, label, trigger, children, className = "light-icon" }: { title: string; label: string; trigger: ReactNode; children: ReactNode; className?: string }) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="light-overlay" /><Dialog.Content className="light-popup" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="light-icon" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="light-popup-body">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function LightScene({ label, children, interactive = false }: { label: string; children: ReactNode; interactive?: boolean }) {
  const time = useLightTime();
  return <svg className="light-scene" viewBox="0 0 800 450" role={interactive ? "group" : "img"} aria-label={label} data-scene-time={time.toFixed(2)}><title>{label}</title><rect width="800" height="450" rx="20" fill="#161b34" />{children}</svg>;
}
export function LightTouch({ label, x, y, width = 130, height = 130, selected, children, onSelect }: { label: string; x: number; y: number; width?: number; height?: number; selected?: boolean; children?: ReactNode; onSelect: () => void }) {
  return <g className="light-scene-choice" role="button" tabIndex={0} aria-label={label} aria-pressed={selected} onClick={onSelect} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } }}>{children}<rect className="light-touch-area" x={x} y={y} width={width} height={height} rx="16" /></g>;
}
export function LightChoices<T extends string>({ label, items, value, onChange, columns }: { label: string; items: readonly { id: T; name: string }[]; value: T; onChange: (value: T) => void; columns?: 2 | 3 }) {
  const id = useId(), root = useRef<HTMLDivElement>(null), dense = items.length > 3;
  const reveal = () => { const row = root.current, selected = row?.querySelector<HTMLInputElement>("input:checked")?.parentElement; if (!row || !selected || row.scrollWidth <= row.clientWidth) return; const box = selected.getBoundingClientRect(), viewport = row.getBoundingClientRect(); if (box.left < viewport.left || box.right > viewport.right) row.scrollLeft += (box.left + box.right - viewport.left - viewport.right) / 2; };
  useEffect(reveal, [value]);
  useEffect(() => { if (!root.current || typeof ResizeObserver === "undefined") return; const observer = new ResizeObserver(reveal); observer.observe(root.current); return () => observer.disconnect(); }, []);
  const select = (item: T, _input: HTMLInputElement) => { onChange(item); if (value === item) reveal(); };
  return <div className={`light-choice-wrap${dense ? " light-dense" : ""}`}><span className="light-swipe" aria-hidden="true">Лизгај за избор</span><div ref={root} className={`light-choices${dense ? " light-choice-grid" : ""}${columns === 3 ? " light-three-columns" : ""}`} role="radiogroup" aria-label={label}>{items.map(item => <label key={item.id} className="light-choice" data-selected={value === item.id}><input type="radio" name={id} value={item.id} checked={value === item.id} onChange={event => select(item.id, event.currentTarget)} onClick={event => { if (value === item.id) select(item.id, event.currentTarget); }} /><span>{item.name}</span></label>)}</div></div>;
}
export function LightRange({ label, value, onChange, min = 0, max = 100, step = 1, display, disabled = false }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; display?: string; disabled?: boolean }) {
  const id = useId();
  return <div className="light-range"><label htmlFor={id}>{label}<output htmlFor={id}>{display ?? value}</output></label><input type="range" id={id} aria-label={label} value={value} min={min} max={max} step={step} aria-valuetext={display} disabled={disabled} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function LightToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button className="light-toggle" type="button" aria-pressed={checked} onClick={() => onChange(!checked)}><span aria-hidden="true">{checked ? "✓" : "+"}</span>{label}</button>;
}
function LightZoom({ children }: { children: ReactNode }) {
  return <Dialog.Root><Dialog.Trigger asChild><button className="light-icon" type="button" aria-label="Зголеми приказ"><ZoomIn aria-hidden="true" /></button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="light-overlay" /><Dialog.Content className="light-popup light-zoom-popup" aria-describedby={undefined}><header><Dialog.Title>Истражи одблиску</Dialog.Title><Dialog.Close className="light-icon" aria-label="Намали приказ"><ZoomOut aria-hidden="true" /></Dialog.Close></header><div className="light-zoom-region" role="region" aria-label="Зголемен приказ со лизгање" tabIndex={0}>{children}</div><p className="light-zoom-hint">Лизгај за да ги разгледаш деталите. Можеш да ги користиш и стрелките на тастатурата.</p></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function LightWorkbench({ topic, scene, children, feedback, ready, count, onDiscover }: { topic: LightTopicId; scene: ReactNode; children: ReactNode; feedback: string; ready: boolean; count?: string; onDiscover: () => void }) {
  const info = lightTopics.find(item => item.id === topic)!, [saved, setSaved] = useState(false);
  return <div className="light-workbench"><div className="light-stage"><div className="light-visual"><div className="light-scene-viewport">{scene}</div></div></div><div className="light-controls">{children}<div className="light-feedback"><p aria-live="polite">{feedback}</p></div><div className="light-discovery"><LightPopup title="Зошто се случува ова?" label="Дознај повеќе" className="light-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{feedback}</p><p>{info.explanation}</p><h3>Испробај{count ? ` · ${count}` : ""}</h3><p>{info.task}</p><p>Откритието е изборно. Сите експерименти се секогаш отворени.</p><div className="light-model-note"><strong>За моделот</strong><p>{info.note}</p></div></LightPopup><button className="light-save" type="button" aria-label="Зачувај откритие" disabled={!ready} onClick={() => { onDiscover(); setSaved(true); }}>{saved ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}<span role="status">{saved ? "Зачувано" : "Зачувај"}</span></button><LightZoom>{scene}</LightZoom></div></div></div>;
}
