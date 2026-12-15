import { useId, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { Lightbulb, X, ZoomIn } from "lucide-react";

export function BodyPopup({ title, label, children, trigger, className = "be-tool" }: { title: string; label: string; children: ReactNode; trigger: ReactNode; className?: string }) {
  return <Dialog.Root><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="be-overlay" /><Dialog.Content className="be-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="be-tool" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="be-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}
export function BodyVisual({ children }: { children: ReactNode }) {
  return <div className="be-visual"><div className="be-scene-viewport">{children}</div></div>;
}
export function BodyEnlarge({ children }: { children: ReactNode }) {
  return <BodyPopup title="Погледни го моделот одблиску" label="Зголеми го моделот" trigger={<ZoomIn aria-hidden="true" />}><div className="be-enlarged">{children}</div><p>Имињата во картата можеш да ги допреш и во зголемениот приказ.</p></BodyPopup>;
}
export function BodyChoices({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <div className="be-choices" role="radiogroup" aria-label={label}>{items.map(item => <label className="be-choice" key={item.id} data-selected={value === item.id}><input type="radio" name={id} value={item.id} checked={value === item.id} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}
export function BodySelect({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <label className="be-select-label" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(item => <option value={item.id} key={item.id}>{item.name}</option>)}</select></label>;
}
export function BodySlider({ label, value, max = 100, display, onChange }: { label: string; value: number; max?: number; display: string; onChange: (value: number) => void }) {
  const id = useId();
  return <div className="be-slider"><label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{display}</output></label><input id={id} aria-label={label} type="range" min="0" max={max} step="1" value={value} aria-valuetext={display} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function BodyMore({ title, children }: { title: string; children: ReactNode }) {
  return <BodyPopup title={title} label="Дознај повеќе" className="be-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}>{children}</BodyPopup>;
}
