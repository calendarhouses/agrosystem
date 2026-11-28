import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { createPortal } from "react-dom";

import {
  Drawer,
  DrawerContent,
  DrawerHeaderHandle,
  DrawerTitle,
  DRAWER_CLOSE_BELOW_HANDLE_CLASS,
} from "@/components/ui/drawer";
import {
  Sheet,
  SheetContent,
} from "@/components/ui/sheet";
import { useIsMobile } from "@/lib/use-mobile";
import { cn } from "@/lib/utils";

/** Акценти панелей палива */
export type FuelSheetAccent =
  | "zinc"
  | "emerald"
  | "sky"
  | "amber"
  | "rose"
  | "fuel";

const accentWell: Record<FuelSheetAccent, string> = {
  zinc: "bg-[#276749] text-white shadow-emerald-900/25",
  emerald: "bg-emerald-600 text-white shadow-emerald-600/30",
  sky: "bg-sky-600 text-white shadow-sky-600/30",
  amber: "bg-amber-500 text-white shadow-amber-500/30",
  rose: "bg-rose-600 text-white shadow-rose-600/30",
  fuel: "bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-amber-600/35",
};

const accentGlow: Record<FuelSheetAccent, string> = {
  zinc: "from-[#276749]/[0.06]",
  emerald: "from-emerald-500/[0.07]",
  sky: "from-sky-500/[0.07]",
  amber: "from-amber-400/[0.09]",
  rose: "from-rose-500/[0.07]",
  fuel: "from-amber-400/[0.1]",
};

export const FUEL_MOBILE_DRAWER_SIZE =
  "h-[calc(var(--vvh,88dvh)-var(--app-bottom-inset))] max-h-[calc(var(--vvh,88dvh)-var(--app-bottom-inset))]";

/** Оболонка SheetContent — єдиний «пуш» стиль для /fuel (ПК) */
export const fuelSheetContentClass = cn(
  "w-full gap-0 overflow-hidden border-l border-[#E5DFD3]/80",
  "bg-[linear-gradient(180deg,#ffffff_0%,#F4F1EA_55%,#EDE8DF_100%)]",
  "p-0 text-zinc-900",
  "shadow-[-12px_0_40px_-12px_rgba(39,33,24,0.16)]",
  "sm:max-w-[26rem]",
  "[&_[data-slot=sheet-close]]:right-4 [&_[data-slot=sheet-close]]:top-4",
  "[&_[data-slot=sheet-close]]:rounded-full [&_[data-slot=sheet-close]]:bg-white/90",
  "[&_[data-slot=sheet-close]]:text-zinc-500 [&_[data-slot=sheet-close]]:shadow-sm",
  "[&_[data-slot=sheet-close]]:ring-1 [&_[data-slot=sheet-close]]:ring-[#E5DFD3]/90",
  "[&_[data-slot=sheet-close]]:hover:bg-white [&_[data-slot=sheet-close]]:hover:text-zinc-800"
);

export const fuelSheetBodyClass = cn(
  "sheet-scroll-body flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto overscroll-contain",
  "touch-pan-y px-5 py-5",
  "pb-[max(2.75rem,calc(1.5rem+var(--safe-bottom)))] sm:px-6"
);

export const fuelSheetStickyFooterClass = cn(
  "mt-auto shrink-0 border-t border-[#E5DFD3]/80",
  "bg-[#F4F1EA]/95 p-4 backdrop-blur-xl",
  "supports-[backdrop-filter]:bg-[#F4F1EA]/85",
  "shadow-[0_-8px_24px_-12px_rgba(39,33,24,0.08)]"
);

export const fuelFieldLabelClass =
  "text-[11px] font-semibold tracking-[0.08em] text-zinc-500 uppercase";

export const fuelInputClass = cn(
  "h-12 w-full rounded-2xl border border-zinc-200/90 bg-white px-4",
  "text-base font-medium text-zinc-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.8)] md:text-sm",
  "outline-none transition-all placeholder:text-zinc-400",
  "focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8"
);

export const fuelSelectTriggerClass = cn(
  "flex h-auto min-h-12 w-full min-w-0 max-w-full items-center justify-between gap-2",
  "rounded-2xl border border-zinc-200/90 bg-white px-4 py-2.5",
  "text-left text-base font-medium text-zinc-900 md:text-sm",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.8)]",
  "outline-none transition-all",
  "focus:border-zinc-400 focus:ring-2 focus:ring-zinc-900/8",
  "data-placeholder:text-zinc-400",
  /* перебиваємо дефолт SelectTrigger: w-fit + md:h-8 */
  "data-[size=default]:h-auto data-[size=default]:min-h-12",
  "md:h-auto md:min-h-12 md:data-[size=default]:h-auto md:data-[size=default]:min-h-12",
  "*:data-[slot=select-value]:line-clamp-none *:data-[slot=select-value]:whitespace-normal"
);

export const fuelSelectItemClass =
  "cursor-pointer rounded-xl px-3 py-3 text-base focus:bg-zinc-100 md:py-2.5 md:text-sm";

export const fuelHeroAmountClass = cn(
  "relative flex items-center justify-center rounded-2xl",
  "border border-zinc-200/90 bg-white p-3",
  "shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_1px_2px_rgba(24,24,27,0.04)]"
);

export const fuelPrimaryBtnClass = cn(
  "h-12 w-full rounded-2xl text-sm font-semibold text-white",
  "bg-[#276749] shadow-[0_8px_20px_-8px_rgba(31,83,57,0.45)]",
  "transition-[transform,background-color,box-shadow] hover:bg-[#1f5339]",
  "active:scale-[0.99]",
  "disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
);

/**
 * Моб: Vaul Drawer як у Полях/Техніці — свайп + handle, non-modal
 * (інакше body pointer-events:none ламає Select/Popover у порталі).
 * ПК: права Sheet без змін.
 */
export function FuelPanelShell({
  open,
  onOpenChange,
  title,
  children,
  className,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
  className?: string;
}) {
  const isMobile = useIsMobile();

  if (isMobile) {
    const dim =
      open && typeof document !== "undefined"
        ? createPortal(
            <div
              aria-hidden
              className="fixed top-0 right-0 bottom-[calc(var(--app-bottom-inset)+var(--keyboard-inset,0px))] left-0 z-[149] bg-black/70 supports-backdrop-filter:backdrop-blur-[3px]"
              onClick={() => onOpenChange(false)}
            />,
            document.body
          )
        : null;

    return (
      <>
        {/*
          modal={false}: Vaul при modal ставить body { pointer-events:none },
          і портальні Select/Popover (Прихід / Списати / Продаж) не клікаються.
          Затемнення — окремим шаром під шторкою (z < content).
        */}
        {dim}
        <Drawer
          open={open}
          onOpenChange={onOpenChange}
          dismissible
          modal={false}
          shouldScaleBackground={false}
          noBodyStyles
        >
          <DrawerContent
            className={cn(
              FUEL_MOBILE_DRAWER_SIZE,
              "flex flex-col overflow-hidden border-[#E5DFD3]/90 bg-[#F4F1EA] pb-0",
              DRAWER_CLOSE_BELOW_HANDLE_CLASS,
              className
            )}
            showCloseButton
          >
            <DrawerTitle className="sr-only">{title}</DrawerTitle>
            <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
              {children}
            </div>
          </DrawerContent>
        </Drawer>
      </>
    );
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange} modal={false}>
      <SheetContent
        side="right"
        showOverlay
        overlayClassName="bg-black/70"
        className={cn(fuelSheetContentClass, className)}
      >
        {children}
      </SheetContent>
    </Sheet>
  );
}

type FuelSheetHeaderProps = {
  icon: LucideIcon;
  title: ReactNode;
  description?: ReactNode;
  accent?: FuelSheetAccent;
  meta?: ReactNode;
  className?: string;
};

/** Єдиний заголовок панелей /fuel (Sheet і Drawer) */
export function FuelSheetHeader({
  icon: Icon,
  title,
  description,
  accent = "zinc",
  meta,
  className,
}: FuelSheetHeaderProps) {
  const isMobile = useIsMobile();

  return (
    <div
      data-sheet-header
      className={cn(
        "relative shrink-0 overflow-hidden border-b border-[#E5DFD3]/80",
        className
      )}
    >
      <div
        aria-hidden
        data-sheet-chrome-secondary
        className={cn(
          "pointer-events-none absolute inset-0 bg-gradient-to-br to-transparent",
          accentGlow[accent]
        )}
      />
      <div
        aria-hidden
        data-sheet-chrome-secondary
        className="pointer-events-none absolute -top-16 -right-10 h-40 w-40 rounded-full bg-white/50 blur-3xl"
      />

      {isMobile ? <DrawerHeaderHandle theme="light" /> : null}

      <div
        data-sheet-header-pad
        className={cn(
          "relative px-5 pb-5 pr-14 sm:px-6",
          isMobile ? "pt-0" : "pt-5"
        )}
      >
        <div className="flex items-start gap-3.5">
          <div
            data-sheet-chrome-icon
            className={cn(
              "flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl shadow-lg",
              accentWell[accent]
            )}
          >
            <Icon className="h-[18px] w-[18px]" strokeWidth={1.9} />
          </div>
          <div className="min-w-0 flex-1 pt-0.5">
            <h2 className="text-[1.05rem] font-bold tracking-tight text-zinc-900 sm:text-lg">
              {title}
            </h2>
            {description ? (
              <p
                data-sheet-chrome-secondary
                className="mt-1 text-[13px] leading-snug text-zinc-500"
              >
                {description}
              </p>
            ) : null}
            {meta ? (
              <div data-sheet-chrome-secondary className="mt-2.5">
                {meta}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}

export function FuelSheetFooter({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        fuelSheetStickyFooterClass,
        "mt-auto flex flex-col gap-2",
        className
      )}
    >
      {children}
    </div>
  );
}

export function FuelSheetHint({
  children,
  tone = "neutral",
  className,
}: {
  children: ReactNode;
  tone?: "neutral" | "emerald" | "amber" | "rose";
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-2xl px-3.5 py-3 text-sm leading-snug",
        tone === "neutral" &&
          "border border-zinc-200/80 bg-zinc-50/90 text-zinc-600",
        tone === "emerald" &&
          "border border-emerald-200/70 bg-emerald-50/80 text-emerald-900",
        tone === "amber" &&
          "border border-amber-200/70 bg-amber-50/80 text-amber-950",
        tone === "rose" &&
          "border border-rose-200/70 bg-rose-50/80 text-rose-800",
        className
      )}
    >
      {children}
    </div>
  );
}
