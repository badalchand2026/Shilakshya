"use client";

import { useState } from "react";
import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = React.ComponentProps<"input"> & { label: string; error?: string; icon?: LucideIcon };

export default function FormField({ label, error, id, className, icon: Icon, type, ...input }: Props) {
  const [show, setShow] = useState(false);
  const fieldId = id ?? input.name;
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={fieldId} className="mb-1.5 block text-sm font-semibold text-navy-900">
        {label}
      </label>
      <div className="relative">
        {Icon && <Icon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-700/60" />}
        <input
          id={fieldId}
          type={isPassword && show ? "text" : type}
          aria-invalid={!!error}
          className={cn(
            "w-full rounded-lg border border-ice-100 bg-ice-50 py-3 text-navy-900 outline-none transition placeholder:text-navy-700/40 focus:border-navy-600 focus:bg-white focus:ring-4 focus:ring-navy-600/10",
            Icon ? "pl-11" : "pl-4",
            isPassword ? "pr-12" : "pr-4",
            error && "border-red-500 focus:border-red-500 focus:ring-red-500/10",
            className,
          )}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setShow(!show)}
            aria-label={show ? "Hide password" : "Show password"}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-navy-700/60 hover:text-navy-900"
          >
            {show ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  );
}

export function FormMessage({ type, children }: { type: "error" | "success"; children: React.ReactNode }) {
  return (
    <p
      role={type === "error" ? "alert" : "status"}
      className={cn(
        "rounded-lg border px-4 py-3 text-sm",
        type === "error" ? "border-red-200 bg-red-50 text-red-700" : "border-green-200 bg-green-50 text-green-700",
      )}
    >
      {children}
    </p>
  );
}

export function SubmitButton({ loading, children }: { loading: boolean; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="w-full rounded-lg bg-navy-900 px-6 py-3.5 text-base font-semibold text-white shadow-md transition hover:bg-navy-700 focus:outline-none focus:ring-4 focus:ring-navy-600/20 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? "Please wait…" : children}
    </button>
  );
}
