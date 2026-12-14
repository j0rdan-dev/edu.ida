import { useId, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Lightbulb, X, ZoomIn } from "lucide-react";

export function ForcePopup({ title, label, children, trigger, className = "fp-tool", onOpen }: { title: string; label: string; children: ReactNode; trigger: ReactNode; className?: string; onOpen?: () => void }) {
  return <Dialog.Root onOpenChange={open => { if (open) onOpen?.(); }}><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="fp-overlay" /><Dialog.Content className="fp-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="fp-tool" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="fp-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function ForceEnlarge({ children, onOpen }: { children: ReactNode; onOpen?: () => void }) {
  return <ForcePopup title="Погледни одблиску" label="Зголеми го моделот" onOpen={onOpen} trigger={<ZoomIn aria-hidden="true" />}><div className="fp-enlarged">{children}</div><p>Разгледај ги деталите. Означените делови можеш да ги допреш и во зголемениот модел.</p></ForcePopup>;
}

type ForceChoice = { id: string; name: string };
export function ForceChoices({ label, value, items, onChange }: { label: string; value: string; items: readonly ForceChoice[]; onChange: (id: string) => void }) {
  const id = useId();
  return <div className="fp-choices" role="radiogroup" aria-label={label}>{items.map(item => <label className="fp-choice" key={item.id} data-selected={value === item.id}><input type="radio" name={id} checked={value === item.id} value={item.id} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}

export function ForceButtons({ label, selected, items, onChange }: { label: string; selected: string[]; items: readonly ForceChoice[]; onChange: (id: string) => void }) {
  return <div className="fp-choices" role="group" aria-label={label}>{items.map(item => <button type="button" className="fp-choice" key={item.id} data-selected={selected.includes(item.id)} aria-pressed={selected.includes(item.id)} onClick={() => onChange(item.id)}>{item.name}</button>)}</div>;
}

export function ForceSelect({ label, value, items, onChange }: { label: string; value: string; items: readonly ForceChoice[]; onChange: (id: string) => void }) {
  const id = useId();
  return <label className="fp-select-label" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>;
}

export function ForceSlider({ label, value, min = 0, max = 100, step = 1, display, onChange }: { label: string; value: number; min?: number; max?: number; step?: number; display: string; onChange: (value: number) => void }) {
  const id = useId();
  return <div className="fp-slider"><label htmlFor={id}>{label}<output aria-hidden="true" htmlFor={id}>{display}</output></label><input id={id} aria-label={label} aria-valuetext={display} type="range" min={min} max={max} step={step} value={value} onChange={event => onChange(Number(event.target.value))} /></div>;
}

export function ForceMore({ title, children, onOpen }: { title: string; children: ReactNode; onOpen?: () => void }) {
  return <ForcePopup title={title} label="Дознај повеќе" onOpen={onOpen} className="fp-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}>{children}</ForcePopup>;
}
