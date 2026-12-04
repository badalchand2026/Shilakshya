import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { CheckCircle2 } from "lucide-react";
import GuestOnly from "@/components/auth/GuestOnly";

const points = ["Expert civil engineers based in Kathmandu", "Transparent pricing with no hidden fees", "From concept to completion, under one roof"];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-between overflow-hidden bg-navy-900 p-12 text-white lg:flex">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 animate-float rounded-full bg-gold-500/10" />
        <div
          className="pointer-events-none absolute -bottom-32 -left-16 h-96 w-96 animate-float rounded-full bg-navy-600/40"
          style={{ animationDelay: "-5s" }}
        />
        <Link href="/" className="relative">
          <Image src="/images/logo-white.svg" alt="Shilakshya" width={240} height={68} priority className="h-28 w-auto" />
        </Link>
        <div className="relative">
          <h2 className="animate-fade-in-up text-4xl font-bold leading-tight">
            Building Nepal&apos;s future, <span className="text-gold-500">one home at a time.</span>
          </h2>
          <ul className="mt-8 space-y-4 text-lg text-ice-100">
            {points.map((p, i) => (
              <li key={p} className="flex animate-fade-in-up items-center gap-3" style={{ animationDelay: `${250 + i * 150}ms` }}>
                <CheckCircle2 className="shrink-0 text-gold-500" /> {p}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-ice-100/70">© {new Date().getFullYear()} Shilakshya Griha Nirman Pvt. Ltd.</p>
      </aside>

      <section className="flex items-center justify-center bg-white px-6 py-12">
        <Suspense>
          <GuestOnly>{children}</GuestOnly>
        </Suspense>
      </section>
    </main>
  );
}
