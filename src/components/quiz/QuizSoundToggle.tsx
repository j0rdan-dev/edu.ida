import { Volume2, VolumeX } from "lucide-react";

interface QuizSoundToggleProps {
  enabled: boolean;
  onToggle: () => void;
}

export default function QuizSoundToggle({ enabled, onToggle }: QuizSoundToggleProps) {
  const Icon = enabled ? Volume2 : VolumeX;

  return (
    <button
      type="button"
      aria-label="Звучни ефекти"
      aria-pressed={enabled}
      onClick={onToggle}
      className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
    >
      <Icon className="h-4 w-4" aria-hidden="true" />
      Звук: {enabled ? "ВКЛ." : "ИСКЛ."}
    </button>
  );
}
