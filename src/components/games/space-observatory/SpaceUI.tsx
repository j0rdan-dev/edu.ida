import { useContext, useId, type ButtonHTMLAttributes, type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { BookmarkCheck, Lightbulb, X, ZoomIn } from "lucide-react";
import { SpaceContext } from "./SpaceContext";

export function Popup({ title, label, children, trigger, className = "so-tool" }: { title: string; label: string; children: ReactNode; trigger: ReactNode; className?: string }) {
  const { pause } = useContext(SpaceContext);
  return <Dialog.Root onOpenChange={open => { if (open) pause(); }}><Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger><Dialog.Portal><Dialog.Overlay className="so-overlay" /><Dialog.Content className="so-dialog" aria-describedby={undefined}><header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="so-tool" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header><div className="so-dialog-content">{children}</div></Dialog.Content></Dialog.Portal></Dialog.Root>;
}

export function Workbench({ children }: { children: ReactNode }) { return <div className="so-workbench">{children}</div>; }
export function Visual({ children }: { children: ReactNode }) {
  return <div className="so-visual"><div className="so-scene-viewport">{children}</div><Popup title="Погледни одблиску" label="Зголеми модел" className="so-tool so-zoom" trigger={<><ZoomIn aria-hidden="true" /><span>Зголеми</span></>}><div className="so-enlarged" role="region" tabIndex={0} aria-label="Зголемен модел со поместување">{children}</div><p>Ако моделот не собира, помести го лево или десно. Означените делови можеш да ги допреш и тука. Состојбата се зачувува кога ќе го затвориш прозорецот.</p></Popup></div>;
}
export function Controls({ children }: { children: ReactNode }) { return <div className="so-controls">{children}</div>; }
export function Action({ className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement>) { return <button type="button" className={`so-action ${className}`} {...props} />; }
export function Fact({ children }: { children: ReactNode }) { return <div className="so-fact" role="status">{children}</div>; }
export function Choices({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <div className="so-choices" role="radiogroup" aria-label={label}>{items.map(item => <label className="so-choice" data-selected={item.id === value} key={item.id}><input type="radio" name={id} value={item.id} checked={item.id === value} onChange={() => onChange(item.id)} /><span>{item.name}</span></label>)}</div>;
}
export function Select({ label, value, items, onChange }: { label: string; value: string; items: readonly { id: string; name: string }[]; onChange: (id: string) => void }) {
  const id = useId();
  return <label className="so-select" htmlFor={id}><span>{label}</span><select id={id} value={value} onChange={event => onChange(event.target.value)}>{items.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>;
}
export function Range({ label, value, onChange, display }: { label: string; value: number; onChange: (n: number) => void; display?: string }) {
  const id = useId();
  return <div className="so-range"><label htmlFor={id}>{label}<output htmlFor={id} aria-hidden="true">{display || `${value}%`}</output></label><input type="range" id={id} aria-label={label} aria-valuetext={display || `${value}%`} min={0} max={100} value={value} onChange={event => onChange(Number(event.target.value))} /></div>;
}
export function Discovery({ onDiscover, discovered, disabled = false }: { onDiscover: () => void; discovered: boolean; disabled?: boolean }) {
  const { more, name } = useContext(SpaceContext);
  return <div className="so-discovery"><Popup title={name} label="Дознај повеќе" className="so-more" trigger={<><Lightbulb aria-hidden="true" /><span>Дознај повеќе</span></>}><p>{more}</p><p className="so-note">Растојанијата и големините се поедноставени. Времето е забрзано за полесно набљудување.</p></Popup><button type="button" className="so-save" onClick={onDiscover} aria-label={discovered ? "Зачувано откритие" : "Зачувај откритие"} disabled={discovered || disabled}><BookmarkCheck aria-hidden="true" />{discovered ? "Зачувано" : "Зачувај"}</button></div>;
}
