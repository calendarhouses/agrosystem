"use client"

import * as React from "react"
import { createPortal } from "react-dom"
import { XIcon } from "lucide-react"
import { Drawer as DrawerPrimitive } from "vaul"
/** Локальна копія: `vaul` не експортує `style.css` у package.json exports → Next build падає. */
import "./vaul-drawer.css"

import { cn } from "@/lib/utils"

/** Глибина вкладеності vaul-drawer — Select/Popover всередині не відкривають другу шторку. */
const DrawerDepthContext = React.createContext(0)

export function useInsideDrawer() {
  return React.useContext(DrawerDepthContext) > 0
}

/** Чи є відкритий drawer/sheet у DOM (для портальних Popover/Select). */
export function useDrawerOpenInDom() {
  const [drawerOpenInDom, setDrawerOpenInDom] = React.useState(false)

  React.useLayoutEffect(() => {
    const check = () =>
      !!document.querySelector(
        '[data-slot="drawer-content"][data-state="open"], [data-slot="sheet-content"][data-state="open"]'
      )
    setDrawerOpenInDom(check())
    const observer = new MutationObserver(check)
    observer.observe(document.body, {
      subtree: true,
      attributes: true,
      attributeFilter: ["data-state"],
    })
    return () => observer.disconnect()
  }, [])

  return drawerOpenInDom
}

/** Затемнення для non-modal drawer (як у Паливі) — не блокує pointer-events на body. */
export function NonModalDrawerBackdrop({
  open,
  onClose,
  className,
}: {
  open: boolean
  onClose: () => void
  className?: string
}) {
  if (!open || typeof document === "undefined") return null
  return createPortal(
    <div
      aria-hidden
      className={cn(
        "fixed top-0 right-0 bottom-[calc(var(--app-bottom-inset)+var(--keyboard-inset,0px))] left-0 z-[259]",
        "bg-black/70 supports-backdrop-filter:backdrop-blur-[3px]",
        className
      )}
      onClick={onClose}
    />,
    document.body
  )
}

function Drawer({
  shouldScaleBackground = false,
  handleOnly = false,
  noBodyStyles = true,
  // Власний MobileKeyboardGuard + scrollIntoView; Vaul iOS-reposition конфліктує з Android.
  repositionInputs = false,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Root>) {
  return (
    <DrawerPrimitive.Root
      data-slot="drawer"
      shouldScaleBackground={shouldScaleBackground}
      handleOnly={handleOnly}
      noBodyStyles={noBodyStyles}
      repositionInputs={repositionInputs}
      {...props}
    />
  )
}

function DrawerTrigger({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Trigger>) {
  return <DrawerPrimitive.Trigger data-slot="drawer-trigger" {...props} />
}

function DrawerPortal({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Portal>) {
  return <DrawerPrimitive.Portal data-slot="drawer-portal" {...props} />
}

function DrawerClose({
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Close>) {
  return <DrawerPrimitive.Close data-slot="drawer-close" {...props} />
}

/** Єдине затемнення шторок у всій системі */
export const DRAWER_OVERLAY_CLASS = cn(
  "fixed top-0 right-0 bottom-[calc(var(--app-bottom-inset)+var(--keyboard-inset,0px))] left-0 z-[260]",
  "bg-black/70 supports-backdrop-filter:backdrop-blur-[3px]"
)

function DrawerOverlay({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Overlay>) {
  return (
    <DrawerPrimitive.Overlay
      data-slot="drawer-overlay"
      className={cn(
        DRAWER_OVERLAY_CLASS,
        "data-[state=closed]:pointer-events-none",
        // Peek/snap: оверлей часто opacity:0, але без цього краде всі тапи
        "pointer-events-none data-[vaul-snap-points=true]:pointer-events-none",
        "data-[vaul-snap-points-overlay=true]:pointer-events-auto",
        "data-[vaul-snap-points=false][data-state=open]:pointer-events-auto",
        className
      )}
      {...props}
    />
  )
}

function DrawerContent({
  className,
  children,
  overlayClassName,
  showCloseButton = true,
  /** false — overlay рендериться окремо (modal={false} + NonModalDrawerBackdrop) */
  showOverlay = true,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Content> & {
  overlayClassName?: string
  showCloseButton?: boolean
  showOverlay?: boolean
}) {
  const depth = React.useContext(DrawerDepthContext)

  return (
    <DrawerPortal>
      {showOverlay ? (
        <DrawerOverlay className={overlayClassName} />
      ) : null}
      <DrawerDepthContext.Provider value={depth + 1}>
        <DrawerPrimitive.Content
          data-slot="drawer-content"
          className={cn(
            "fixed inset-x-0 bottom-[calc(var(--app-bottom-inset)+var(--kb-height,var(--keyboard-inset,0px)))] z-[260] flex max-h-[var(--app-sheet-max)] flex-col overflow-hidden rounded-t-[1.75rem] border border-[#E5DFD3]/80 bg-[#F4F1EA] outline-none",
            "pb-3",
            "data-[state=closed]:pointer-events-none data-[state=open]:pointer-events-auto",
            className
          )}
          {...props}
        >
          {children}
          {showCloseButton ? (
            <DrawerPrimitive.Close
              data-slot="drawer-close"
              className={cn(
                "absolute top-2.5 right-3 z-20 inline-flex h-9 w-9 items-center justify-center rounded-full",
                "bg-white/80 text-zinc-500 shadow-sm ring-1 ring-zinc-200/80",
                "transition-colors hover:bg-white hover:text-zinc-800",
                "touch-manipulation"
              )}
              aria-label="Закрити"
            >
              <XIcon className="h-4 w-4" />
            </DrawerPrimitive.Close>
          ) : null}
        </DrawerPrimitive.Content>
      </DrawerDepthContext.Provider>
    </DrawerPortal>
  )
}

function DrawerHandle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Handle>) {
  return (
    <DrawerPrimitive.Handle
      data-slot="drawer-handle"
      className={cn(
        "relative mx-auto mt-1.5 mb-0.5 flex h-11 w-full shrink-0 touch-none items-center justify-center bg-transparent",
        "before:block before:h-1.5 before:w-12 before:rounded-full before:bg-zinc-400/80 before:content-['']",
        className
      )}
      {...props}
    />
  )
}

export type DrawerHandleTheme = "light" | "dark"

/** Ручка свайпу всередині кольорового заголовка шторки (не окремою смугою). */
export function DrawerHeaderHandle({
  theme = "light",
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Handle> & {
  theme?: DrawerHandleTheme
}) {
  return (
    <DrawerHandle
      className={cn(
        "relative z-10 mb-0 h-9 shrink-0 bg-transparent",
        "before:h-1 before:w-10",
        theme === "dark" ? "before:bg-white/35" : "before:bg-zinc-400/80",
        className
      )}
      {...props}
    />
  )
}

/** Зсув кнопки закриття під ручку в заголовку. */
export const DRAWER_CLOSE_BELOW_HANDLE_CLASS =
  "[&_[data-slot=drawer-close]]:top-10"

function DrawerHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex flex-col gap-0.5 px-4 pr-14 text-left", className)}
      {...props}
    />
  )
}

function DrawerTitle({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Title>) {
  return (
    <DrawerPrimitive.Title
      data-slot="drawer-title"
      className={cn("text-base font-semibold text-foreground", className)}
      {...props}
    />
  )
}

function DrawerDescription({
  className,
  ...props
}: React.ComponentProps<typeof DrawerPrimitive.Description>) {
  return (
    <DrawerPrimitive.Description
      data-slot="drawer-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  )
}

export {
  Drawer,
  DrawerTrigger,
  DrawerPortal,
  DrawerOverlay,
  DrawerClose,
  DrawerContent,
  DrawerHandle,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
}
