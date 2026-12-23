import { useEffect, useRef, type ReactNode } from 'react'
import { lockScroll } from '@/motion/scroll'

interface DialogProps {
  open: boolean
  onClose: () => void
  /** Accessible name, read when the dialog opens. */
  label: string
  className?: string
  children: ReactNode
}

/**
 * A native modal <dialog>: the browser traps focus, closes on Escape and returns focus
 * to whatever opened it. While it is open the page behind does not scroll.
 */
export function Dialog({ open, onClose, label, className, children }: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
    if (!open) return
    return lockScroll()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={className}
      aria-label={label}
      data-lenis-prevent=""
      onClose={onClose}
      onCancel={(event) => {
        // Let React own the open state so the close is never out of step with it.
        event.preventDefault()
        onClose()
      }}
    >
      {open ? children : null}
    </dialog>
  )
}
