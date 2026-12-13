import { type ReactNode } from "react";
import * as Dialog from "@radix-ui/react-dialog";
import { X } from "lucide-react";

/** A focus-trapped reading panel. Opening it leaves the experiment mounted. */
export function SkyPopup({ title, trigger, children, label, className = "sw-help-button" }: {
  title: string; trigger: ReactNode; children: ReactNode; label?: string; className?: string;
}) {
  return <Dialog.Root>
    <Dialog.Trigger asChild><button type="button" className={className} aria-label={label}>{trigger}</button></Dialog.Trigger>
    <Dialog.Portal>
      <Dialog.Overlay className="sw-popup-overlay" />
      <Dialog.Content className="sw-popup" aria-describedby={undefined}>
        <header><Dialog.Title>{title}</Dialog.Title><Dialog.Close className="sw-popup-close" aria-label="Затвори"><X aria-hidden="true" /></Dialog.Close></header>
        <div className="sw-popup-body">{children}</div>
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}
