import { cn } from "@/lib/cn";
import type { ReactNode } from "react";

export function PhoneFrame({
  children,
  className,
  innerClassName,
  notch = true,
  buttons = true,
}: {
  children: ReactNode;
  className?: string;
  innerClassName?: string;
  notch?: boolean;
  buttons?: boolean;
}) {
  return (
    <div className={cn("phone-shell", className)}>
      {buttons && (
        <>
          <span className="absolute -left-[3px] top-[22%] h-8 w-[3px] rounded-l bg-[#2a2420]" />
          <span className="absolute -left-[3px] top-[32%] h-14 w-[3px] rounded-l bg-[#2a2420]" />
          <span className="absolute -left-[3px] top-[42%] h-14 w-[3px] rounded-l bg-[#2a2420]" />
          <span className="absolute -right-[3px] top-[30%] h-20 w-[3px] rounded-r bg-[#2a2420]" />
        </>
      )}
      <div className={cn("phone-inner h-full w-full", innerClassName)}>
        {notch && (
          <div className="phone-notch">
            <span className="absolute right-4 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#1a1a1a]" />
            <span className="absolute right-7 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-[#1a1a1a]" />
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
