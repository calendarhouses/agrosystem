"use client"

import * as React from "react"
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog"

import { SwipeableSheet, SheetDragHandle, useSwipeSheetDrag } from "@/components/ui/swipe-sheet"
import { useIsMobile } from "@/lib/use-mobile"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { XIcon } from "lucide-react"

const OVERLAY_Z = "z-[260]"

function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "fixed top-0 right-0 bottom-[calc(var(--app-bottom-inset)+var(--keyboard-inset,0px))] left-0 isolate bg-black/70 duration-200 supports-backdrop-filter:backdrop-blur-[3px] data-open:animate-in data-open:fade-in-0 data-closed:animate-out data-closed:fade-out-0",
        className,
        OVERLAY_Z
      )}
      {...props}
    />
  )
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  /** center — компактна картка (confirm). auto/sheet — нижня шторка на мобілці */
  presentation = "auto",
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean
  presentation?: "auto" | "sheet" | "center"
}) {
  const isMobile = useIsMobile()
  const closeRef = React.useRef<HTMLButtonElement>(null)
  const useSheet = isMobile && presentation !== "center"

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        data-presentation={useSheet ? "sheet" : "center"}
        data-vaul-no-drag=""
        className={cn(
          "fixed top-1/2 left-1/2 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-4 rounded-xl bg-popover p-4 text-sm text-popover-foreground ring-1 ring-foreground/10 duration-100 outline-none sm:max-w-sm data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95",
          useSheet &&
            "top-auto bottom-[calc(var(--app-bottom-inset)+var(--kb-height,var(--keyboard-inset,0px)))] left-0 right-0 max-h-[var(--app-sheet-max)] max-w-none translate-x-0 translate-y-0 gap-0 overflow-hidden rounded-t-3xl rounded-b-none p-0 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] shadow-2xl data-open:zoom-in-100",
          !useSheet &&
            isMobile &&
            "w-[min(100%-2rem,22rem)] max-w-[min(100%-2rem,22rem)]",
          className,
          OVERLAY_Z
        )}
        {...props}
      >
        {useSheet ? (
          <SwipeableSheet
            className="max-h-[var(--app-sheet-max)]"
            showHandle={false}
            onSwipeDown={() => closeRef.current?.click()}
          >
            <div
              className="sheet-scroll-body min-h-0 flex-1 overflow-y-auto overscroll-none p-4"
              data-sheet-scroll="true"
            >
              {children}
            </div>
          </SwipeableSheet>
        ) : (
          children
        )}
        {useSheet ? (
          <DialogPrimitive.Close ref={closeRef} className="sr-only">
            Закрити
          </DialogPrimitive.Close>
        ) : null}
        {showCloseButton ? (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="ghost"
                className="absolute top-2 right-2 z-10"
                size="icon-sm"
              />
            }
          >
            <XIcon />
            <span className="sr-only">Закрити</span>
          </DialogPrimitive.Close>
        ) : null}
      </DialogPrimitive.Popup>
    </DialogPortal>
  )
}

function DialogHeader({ className, children, ...props }: React.ComponentProps<"div">) {
  const isMobile = useIsMobile()
  const startDrag = useSwipeSheetDrag()

  return (
    <div
      data-slot="dialog-header"
      className={cn("relative flex flex-col gap-2", className)}
      {...props}
    >
      {isMobile && startDrag ? (
        <SheetDragHandle
          className="pt-1.5 pb-0"
          onPointerDown={startDrag}
        />
      ) : null}
      {children}
    </div>
  )
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "-mx-4 -mb-4 flex flex-col-reverse gap-2 rounded-b-xl border-t bg-muted/50 p-4 sm:flex-row sm:justify-end",
        className
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outline" />}>
          Close
        </DialogPrimitive.Close>
      )}
    </div>
  )
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(
        "font-heading text-base leading-none font-medium",
        className
      )}
      {...props}
    />
  )
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className
      )}
      {...props}
    />
  )
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
}
