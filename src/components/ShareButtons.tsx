import { Facebook, MessageCircle, Phone } from "lucide-react";
import { canonicalUrl } from "@/lib/seo";

interface ShareButtonsProps {
  text: string;
  path?: string;
  label?: string;
  className?: string;
}

export default function ShareButtons({
  text,
  path = window.location.pathname,
  label = "Сподели",
  className = "",
}: ShareButtonsProps) {
  // Attempts and results need local session state. Link to the quiz start
  // page with fresh referral tags, without the current query or fragment.
  const sharePath = path.split(/[?#]/, 1)[0].replace(/\/(?:quiz|results)\/?$/, "");
  const shareUrl = (source: "viber" | "whatsapp" | "facebook") => {
    const url = new URL(canonicalUrl(sharePath));
    url.searchParams.set("utm_source", source);
    url.searchParams.set("utm_medium", "social");
    url.searchParams.set("utm_campaign", "share_button");
    return url.href;
  };
  const message = (source: "viber" | "whatsapp") => encodeURIComponent(`${text}\n${shareUrl(source)}`);
  const linkClass = "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";

  return (
    <div role="group" aria-label={label} className={`share-buttons text-center ${className}`}>
      <p className="mb-3 text-sm font-semibold text-muted-foreground">{label}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <a
          href={`viber://forward?text=${message("viber")}`}
          aria-label={`${label} на Viber`}
          title="Сподели преку инсталираната Viber апликација"
          className={`${linkClass} bg-[#7360a6] hover:bg-[#5f4d8c]`}
        >
          <Phone className="h-4 w-4" aria-hidden="true" />
          Viber
        </a>
        <a
          href={`https://wa.me/?text=${message("whatsapp")}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} на WhatsApp`}
          className={`${linkClass} bg-[#128c4e] hover:bg-[#0e713f]`}
        >
          <MessageCircle className="h-4 w-4" aria-hidden="true" />
          WhatsApp
        </a>
        <a
          href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl("facebook"))}`}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${label} на Facebook`}
          className={`${linkClass} bg-[#0866ff] hover:bg-[#0553d6]`}
        >
          <Facebook className="h-4 w-4" aria-hidden="true" />
          Facebook
        </a>
      </div>
    </div>
  );
}
