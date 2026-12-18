'use client'

import { useEffect } from 'react'

let locks = 0
let saved: { el: HTMLElement; overflow: string; paddingRight: string }[] = []

/** Elements that scroll on their own (the dashboard's main area) carry data-scroll-container. */
function targets() {
  return [document.body, ...Array.from(document.querySelectorAll<HTMLElement>('[data-scroll-container]'))]
}

/**
 * Stops the page behind an open drawer, menu or dialog from scrolling.
 * Several overlays can be open at once: the page is released when the last one closes.
 */
export function useScrollLock(active: boolean) {
  useEffect(() => {
    if (!active) return
    if (locks === 0) {
      const scrollbar = window.innerWidth - document.documentElement.clientWidth
      saved = targets().map(el => ({ el, overflow: el.style.overflow, paddingRight: el.style.paddingRight }))
      saved.forEach(({ el }) => {
        const gap = el === document.body && scrollbar > 0 ? scrollbar : 0 // keeps the layout from jumping sideways
        el.style.overflow = 'hidden'
        if (gap) el.style.paddingRight = `${gap}px`
      })
    }
    locks += 1
    return () => {
      locks -= 1
      if (locks === 0) {
        saved.forEach(({ el, overflow, paddingRight }) => { el.style.overflow = overflow; el.style.paddingRight = paddingRight })
        saved = []
      }
    }
  }, [active])
}
