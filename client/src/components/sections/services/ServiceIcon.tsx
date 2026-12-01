import { BadgeCheck, Building2, ClipboardCheck, Compass, Handshake, HardHat, House, LifeBuoy, PaintBucket, PenTool, Wrench } from "lucide-react";
import type { LucideIcon } from "lucide-react";

// The admin does not store an icon, so one is chosen from the words in the service title.
const rules: [RegExp, LucideIcon][] = [
  [/consult|concept/i, PenTool],
  [/architect|engineering|design/i, Compass],
  [/management|supervis/i, HardHat],
  [/contract|build/i, Building2],
  [/renovat|remodel|repair/i, House],
  [/municipal|permit|drawing|approval/i, ClipboardCheck],
  [/interior|exterior|finish/i, PaintBucket],
  [/quality|inspect/i, BadgeCheck],
  [/handover|complete/i, Handshake],
  [/support|maintenance|after/i, LifeBuoy],
];

export function iconFor(title: string): LucideIcon {
  return rules.find(([pattern]) => pattern.test(title))?.[1] ?? Wrench;
}

/** Round navy badge holding the service icon. */
export default function ServiceIcon({ title, className = "p-3" }: { title: string; className?: string }) {
  const Icon = iconFor(title);
  return (
    <span className={`mr-4 inline-flex shrink-0 rounded-full bg-navy-900 text-white ${className}`}>
      <Icon size={24} aria-hidden />
    </span>
  );
}
