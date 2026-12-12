import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookOpen, Check, Lightbulb, X, ZoomIn, ZoomOut } from "lucide-react";
import { mixTopics, type MixTopicId } from "@/data/mixtureStudio";
import { useMixTime } from "./MixMotion";

export function MixPopup({ title, label, trigger, children, className = "mix-icon" }: { title: string; label: string; trigger: ReactNode; children: ReactNode; className?: string }) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="mix-overlay" /><Dialog.Content className="mix-popup" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="mix-icon" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="mix-popup-body">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function MixScene({ label, children, interactive = false }: { label: string; children: ReactNode; interactive?: boolean }) {
  const time = useMixTime();
  return <svg className="mix-scene" viewBox="0 0 800 450" role={interactive ? "group" : "img"} aria-label={label} data-scene-time={time.toFixed(2)}><title>{label}</title><rect width="800" height="450" rx="20" fill="#f4f7ff" />{children}</svg>;
}
export function MixTouch({ label, x, y, width = 130, height = 130, selected = false, children, onSelect }: { label: string; x: number; y: number; width?: number; height?: number; selected?: boolean; children?: ReactNode; onSelect: () => void }) {
  return <g className="mix-scene-choice" role="button" tabIndex={0} aria-label={label} aria-pressed={selected} onClick={onSelect} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } }}>{children}<rect className="mix-touch-area" x={x} y={y} width={width} height={height} rx="16" /></g>;
}
export function MixChoices<T extends string>({ label, items, value, onChange, columns }: { label: string; items: readonly { id: T; name: string }[]; value: T; onChange: (value: T) => void; columns?: 2 | 3 }) {
  const id = useId(), root = useRef<HTMLDivElement>(null), dense = items.length > 3;
  const reveal = () => { const row = root.current, selected = row?.querySelector<HTMLInputElement>("input:checked")?.parentElement; if (!row || !selected || row.scrollWidth <= row.clientWidth) return; const box = selected.getBoundingClientRect(), viewport = row.getBoundingClientRect(); if (box.left < viewport.left || box.right > viewport.right) row.scrollLeft += (box.left + box.right - viewport.left - viewport.right) / 2; };
  useEffect(reveal, [value]);
  useEffect(() => { if (!root.current || typeof ResizeObserver === "undefined") return; const observer = new ResizeObserver(reveal); observer.observe(root.current); return () => observer.disconnect(); }, []);
  const select = (item: T, _input: HTMLInputElement) => { onChange(item); if (value === item) reveal(); };
  return <div className={`mix-choice-wrap${dense ? " mix-dense" : ""}`}><span className="mix-swipe" aria-hidden="true">Лизгај за избор</span><div ref={root} className={`mix-choices${dense ? " mix-choice-grid" : ""}${columns === 3 ? " mix-three-columns" : ""}`} role="radiogroup" aria-label={label}>{items.map(item => <label key={item.id} className="mix-choice" data-selected={value === item.id}><input type="radio" name={id} value={item.id} checked={value === item.id} onChange={event => select(item.id, event.currentTarget)} onClick={event => { if (value === item.id) select(item.id, event.currentTarget); }} /><span>{item.name}</span></label>)}</div></div>;
}
export function MixRange({ label, value, onChange, min = 0, max = 100, step = 1, display, disabled = false }: { label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; display?: string; disabled?: boolean }) {
  const id = useId();
  return <div className="mix-range"><label htmlFor={id}>{label}<output htmlFor={id}>{display ?? value}</output></label><input type="range" id={id} aria-label={label} value={value} min={min} max={max} step={step} aria-valuetext={display} disabled={disabled} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function MixToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button className="mix-toggle" type="button" aria-pressed={checked} onClick={() => onChange(!checked)}><span aria-hidden="true">{checked ? "✓" : "+"}</span>{label}</button>;
}
function MixZoom({ children }: { children: ReactNode }) {
  return <Dialog.Root><Dialog.Trigger asChild><button className="mix-icon" type="button" aria-label="Зголеми приказ"><ZoomIn aria-hidden="true" /></button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="mix-overlay" /><Dialog.Content className="mix-popup mix-zoom-popup" aria-describedby={undefined}><header><Dialog.Title>Истражи одблиску</Dialog.Title><Dialog.Close className="mix-icon" aria-label="Намали приказ"><ZoomOut aria-hidden="true" /></Dialog.Close></header><div className="mix-zoom-region" role="region" aria-label="Зголемен приказ со лизгање" tabIndex={0}>{children}</div><p className="mix-zoom-hint">Лизгај за да ги разгледаш деталите. Можеш да ги користиш и стрелките на тастатурата.</p></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function MixWorkbench({ topic, scene, children, feedback, ready, count, onDiscover }: { topic: MixTopicId; scene: ReactNode; children: ReactNode; feedback: string; ready: boolean; count?: string; onDiscover: () => void }) {
  const info = mixTopics.find(item => item.id === topic)!, [saved, setSaved] = useState(false);
  return <div className="mix-workbench"><div className="mix-stage"><div className="mix-visual"><div className="mix-scene-viewport">{scene}</div></div></div><div className="mix-controls">{children}<div className="mix-feedback"><p aria-live="polite">{feedback}</p></div><div className="mix-discovery"><MixPopup title="Што покажува експериментот?" label="Дознај повеќе" className="mix-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{feedback}</p><p>{info.explanation}</p><h3>Испробај{count ? ` · ${count}` : ""}</h3><p>{info.task}</p><p>Откритието е изборно. Сите експерименти се секогаш отворени.</p><div className="mix-model-note"><strong>За моделот</strong><p>{info.note}</p></div></MixPopup><button className="mix-save" type="button" aria-label="Зачувај откритие" disabled={!ready} onClick={() => { onDiscover(); setSaved(true); }}>{saved ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}<span role="status">{saved ? "Зачувано" : "Зачувај"}</span></button><MixZoom>{scene}</MixZoom></div></div></div>;
}
