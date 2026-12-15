import { useId, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Lightbulb, X, ZoomIn } from "lucide-react";

export function HealthPopup({ title, label, children, trigger, className = "hh-tool" }: { title: string; label: string; children: ReactNode; trigger: ReactNode; className?: string }) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="hh-overlay" /><Dialog.Content className="hh-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="hh-tool" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="hh-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function HealthEnlarge({ children }: { children: ReactNode }) {
  return <HealthPopup title="Погледни одблиску" label="Зголеми го моделот" trigger={<ZoomIn aria-hidden="true" />}><div className="hh-enlarged">{children}</div><p>Разгледај ги деталите. Ако моделот има означени избори, можеш да ги допреш и тука.</p></HealthPopup>;
}
export function HealthChoices({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <div className="hh-choices" role="radiogroup" aria-label={label}>{items.map(item => <label className="hh-choice" key={item.id} data-selected={value === item.id}><input type="radio" name={id} checked={value === item.id} value={item.id} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}
export function HealthButtons({ label, selected, items, onChange }: { label: string; selected: string[]; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  return <div className="hh-choices" role="group" aria-label={label}>{items.map(item => <button type="button" className="hh-choice" key={item.id} data-selected={selected.includes(item.id)} aria-pressed={selected.includes(item.id)} onClick={() => onChange(item.id)}>{item.name}</button>)}</div>;
}
export function HealthSelect({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <label className="hh-select-label" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>;
}
export function HealthSlider({ label, value, min = 0, max = 100, display, onChange }: { label: string; value: number; min?: number; max?: number; display: string; onChange: (value: number) => void }) {
  const id = useId();
  return <div className="hh-slider"><label htmlFor={id}>{label}<output aria-hidden="true" htmlFor={id}>{display}</output></label><input id={id} aria-label={label} aria-valuetext={display} type="range" min={min} max={max} step="1" value={value} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function HealthMore({ title, children }: { title: string; children: ReactNode }) {
  return <HealthPopup title={title} label="Дознај повеќе" className="hh-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}>{children}</HealthPopup>;
}
