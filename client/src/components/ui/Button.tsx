import Link from "next/link";
import { cn } from "@/lib/utils";

type Props = { href: string; variant?: "gold" | "navy" | "outline"; className?: string; children: React.ReactNode };

const styles = {
  gold: "bg-gold-500 text-navy-900 hover:bg-gold-600 hover:text-white",
  navy: "bg-navy-900 text-white hover:bg-navy-700",
  outline: "border border-white text-white hover:bg-white hover:text-navy-900",
};

export default function Button({ href, variant = "gold", className, children }: Props) {
  return (
    <Link
      href={href}
      className={cn(
        "inline-block rounded-md px-6 py-3 font-semibold transition-all duration-300 hover:-translate-y-0.5 hover:shadow-lg active:translate-y-0 active:scale-[0.98]",
        styles[variant],
        className,
      )}
    >
      {children}
    </Link>
  );
}
