import { useId, useState, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookOpen, Check, Lightbulb, X, ZoomIn, ZoomOut } from "lucide-react";

export function FlowerPopup({ title, label, trigger, children, className = "fl-icon" }: {
  title: string; label: string; trigger: ReactNode; children: ReactNode; className?: string;
}) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fl-overlay" /><Dialog.Content className="fl-popup" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="fl-icon" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="fl-popup-body">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function FlowerVisual({ children }: { children: ReactNode }) {
  return <Dialog.Root><div className="fl-visual"><div className="fl-scene-viewport">{children}</div><Dialog.Trigger asChild><button type="button" className="fl-icon fl-zoom" aria-label="Зголеми приказ"><ZoomIn aria-hidden="true" /></button></Dialog.Trigger></div><Dialog.Portal><Dialog.Overlay className="fl-overlay" /><Dialog.Content className="fl-popup fl-zoom-popup" aria-describedby={undefined}><header><Dialog.Title>Погледни одблиску</Dialog.Title><Dialog.Close className="fl-icon" aria-label="Намали приказ"><ZoomOut aria-hidden="true" /></Dialog.Close></header><div className="fl-zoom-region" tabIndex={0} role="region" aria-label="Зголемен приказ со лизгање">{children}</div><p className="fl-zoom-hint">Лизгај за да ги разгледаш деталите. Можеш да ги користиш и стрелките на тастатурата.</p></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function FlowerSlider({ label, value, onChange, min = 0, max = 100, step = 1, display, disabled = false }: {
  label: string; value: number; onChange: (value: number) => void; min?: number; max?: number; step?: number; display?: string; disabled?: boolean;
}) {
  const id = useId();
  return <div className="fl-slider"><label htmlFor={id}>{label}<output htmlFor={id}>{display ?? value}</output></label><input id={id} aria-label={label} type="range" min={min} max={max} step={step} value={value} disabled={disabled} aria-valuetext={display} onChange={event => onChange(Number(event.target.value))} /></div>;
}

export function FlowerChoices<T extends string>({ label, value, items, onChange }: {
  label: string; value: T; items: readonly { id: T; name: string }[]; onChange: (id: T) => void;
}) {
  const id = useId();
  return <div className={`fl-choices${items.length > 3 ? " fl-choice-grid" : ""}`} role="radiogroup" aria-label={label}>{items.map(item => <label className="fl-choice" key={item.id} data-selected={item.id === value}><input type="radio" name={id} value={item.id} checked={item.id === value} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}

export function FlowerToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <button className="fl-toggle" type="button" aria-pressed={checked} onClick={() => onChange(!checked)}><span aria-hidden="true">{checked ? "✓" : "+"}</span>{label}</button>;
}

export function FlowerWorkbench({ scene, children, feedback, explanation, note, task, ready, count, onDiscover }: {
  scene: ReactNode; children: ReactNode; feedback: string; explanation: ReactNode; note?: ReactNode; task: string; ready: boolean; count?: string; onDiscover: () => void;
}) {
  const [saved, setSaved] = useState(false);
  return <div className="fl-workbench"><div className="fl-stage"><FlowerVisual>{scene}</FlowerVisual></div><div className="fl-controls">{children}<div className="fl-feedback"><p aria-live="polite">{feedback}</p></div><div className="fl-discovery"><FlowerPopup title="Што открива моделот?" label="Дознај повеќе" className="fl-more-info" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{feedback}</p>{typeof explanation === "string" ? <p>{explanation}</p> : explanation}<h3>Твојот ботанички дневник{count && ` · ${count}`}</h3><p>{task}</p><p>Зачувај го откритието кога ќе го испробаш моделот. Другите истражувања се секогаш отворени.</p>{note && <div className="fl-model-note"><strong>За моделот</strong><p>{note}</p></div>}</FlowerPopup><button type="button" className="fl-save" aria-label="Зачувај откритие" disabled={!ready} onClick={() => { onDiscover(); setSaved(true); }}>{saved ? <Check aria-hidden="true" /> : <BookOpen aria-hidden="true" />}<span role="status">{saved ? "Зачувано" : "Зачувај"}</span></button></div></div></div>;
}
