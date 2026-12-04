import Image from "next/image";
import Link from "next/link";

/** Form panel used on every auth page (the brand panel lives in the (auth) layout). */
export default function AuthCard({
  title,
  subtitle,
  children,
  footer,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-md animate-fade-in-up">
      <Link href="/" className="mb-8 block lg:hidden">
        <Image src="/images/logo.svg" alt="Shilakshya" width={200} height={56} priority className="h-24 w-auto" />
      </Link>
      <h1 className="text-3xl font-bold text-navy-900">{title}</h1>
      {subtitle && <p className="mt-2 text-navy-700">{subtitle}</p>}
      <div className="mt-8">{children}</div>
      {footer && <div className="mt-8 text-center text-navy-700">{footer}</div>}
    </div>
  );
}
