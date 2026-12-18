'use client'

import { useCallback, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { MoreVertical } from 'lucide-react'

/**
 * A "more actions" menu that floats above everything. It is drawn on the page root with fixed
 * positioning, so tables and cards with overflow hidden or scrolling never clip it, and it takes no layout space.
 */
export default function ActionMenu({ label, children, width = 176 }: { label: string; children: ReactNode; width?: number }) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ top?: number; bottom?: number; right: number } | null>(null)
  const button = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)

  const place = useCallback(() => {
    const trigger = button.current?.getBoundingClientRect()
    if (!trigger) return
    const height = panel.current?.offsetHeight ?? 0
    const right = Math.max(8, window.innerWidth - trigger.right)
    const fitsBelow = trigger.bottom + 4 + height <= window.innerHeight - 8
    const fitsAbove = trigger.top - 4 - height >= 8
    setPosition(!fitsBelow && fitsAbove
      ? { bottom: window.innerHeight - trigger.top + 4, right }
      : { top: Math.max(8, trigger.bottom + 4), right })
  }, [])

  useLayoutEffect(() => { if (open) place() }, [open, place])

  useEffect(() => {
    if (!open) return
    const close = () => setOpen(false)
    const outside = (event: PointerEvent) => {
      const target = event.target as Node
      if (!panel.current?.contains(target) && !button.current?.contains(target)) close()
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') { close(); button.current?.focus() } }
    // any scrolling or resizing closes it, so it never drifts away from its button
    window.addEventListener('scroll', close, true)
    window.addEventListener('resize', close)
    document.addEventListener('pointerdown', outside)
    document.addEventListener('keydown', escape)
    return () => {
      window.removeEventListener('scroll', close, true)
      window.removeEventListener('resize', close)
      document.removeEventListener('pointerdown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [open])

  return (
    <>
      <button
        ref={button}
        type="button"
        onClick={() => setOpen(current => !current)}
        aria-label={label}
        aria-expanded={open}
        aria-haspopup="menu"
        className="rounded-lg p-2 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <MoreVertical className="w-4 h-4" />
      </button>
      {open && createPortal(
        <div
          ref={panel}
          role="menu"
          style={{ ...position, width: Math.min(width, window.innerWidth - 16), visibility: position ? 'visible' : 'hidden' }}
          // clicking an item closes the menu (the action itself still runs)
          onClick={event => { if ((event.target as HTMLElement).closest('a, button')) setOpen(false) }}
          className="fixed z-[70] max-h-[calc(100vh-1rem)] overflow-y-auto overscroll-contain rounded-xl border border-gray-100 bg-white py-1 shadow-xl"
        >
          {children}
        </div>,
        document.body,
      )}
    </>
  )
}
