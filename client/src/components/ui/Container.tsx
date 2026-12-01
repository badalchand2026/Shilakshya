import { cn } from "@/lib/utils";

export default function Container({ className, children }: { className?: string; children?: React.ReactNode }) {
  return <div className={cn("mx-auto w-full max-w-[1550px] px-5 sm:px-8 lg:px-[5vw] min-[1550px]:px-12", className)}>{children}</div>;
}
