import { useContext, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookmarkCheck, Lightbulb, X, ZoomIn } from "lucide-react";
import { WorkshopContext } from "./WorkshopContext";

export function Popup({ title, label, children, trigger, className = "ws-tool" }: { title: string; label: string; children: ReactNode; trigger: ReactNode; className?: string }) {
  const { pause } = useContext(WorkshopContext);
  return <Dialog.Root onOpenChange={open => { if (open) pause(); }}><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="ws-overlay" /><Dialog.Content className="ws-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="ws-tool" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="ws-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function Workbench({ children }: { children: ReactNode }) { return <div className="ws-workbench">{children}</div>; }
export function Visual({ children }: { children: ReactNode }) {
  return <div className="ws-visual"><div className="ws-scene-viewport">{children}</div><Popup title="Погледни одблиску" label="Зголеми го моделот" className="ws-tool ws-zoom" trigger={<ZoomIn aria-hidden="true" />}><div className="ws-enlarged">{children}</div><p>Означените делови можеш да ги допреш и тука. Моделот останува ист кога ќе го затвориш прозорецот.</p></Popup></div>;
}
export function Controls({ children }: { children: ReactNode }) { return <div className="ws-controls">{children}</div>; }
export function Action({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) { return <button type="button" className={`ws-action ${className}`} {...props} />; }
export function Fact({ children }: { children: ReactNode }) { return <div className="ws-fact" role="status">{children}</div>; }
export function Choices({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <div className="ws-choices" role="radiogroup" aria-label={label}>{items.map(item => <label className="ws-choice" data-selected={item.id === value} key={item.id}><input type="radio" name={id} value={item.id} checked={item.id === value} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}
export function Select({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <label className="ws-select" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>;
}
export function Range({ label, value, onChange, display }: { label: string; value: number; onChange: (n: number) => void; display?: string }) {
  const id = useId();
  return <div className="ws-range"><label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{display || `${value}%`}</output></label><input type="range" id={id} aria-label={label} aria-valuetext={display || `${value}%`} min={0} max={100} value={value} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function Discovery({ onDiscover, discovered, disabled = false }: { onDiscover: () => void; discovered: boolean; disabled?: boolean }) {
  const { more, name } = useContext(WorkshopContext);
  return <div className="ws-discovery"><Popup title={name} label="Дознај повеќе" className="ws-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{more}</p><p className="ws-note">Виртуелен модел: движењата, времето и прикажаните промени се поедноставени за набљудување.</p></Popup><button type="button" className="ws-save" onClick={onDiscover} disabled={discovered || disabled}><BookmarkCheck aria-hidden="true" />{discovered ? "Зачувано" : "Зачувај"}</button></div>;
}
