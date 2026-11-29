import { useEffect } from 'react'
import { App } from '@capacitor/app'
import { useRouter } from '@tanstack/react-router'
import { isNativeApp } from '@/lib/platform'

/** Android back: close the open overlay, else go back a page, else leave the app. */
export function useAndroidBack() {
  const router = useRouter()
  useEffect(() => {
    if (!isNativeApp) return
    const listener = App.addListener('backButton', ({ canGoBack }) => {
      if (document.querySelector('[role="dialog"], [role="alertdialog"]')) {
        // Dialogs, drawers and the lightbox all close on Escape; the lightbox swallows it first.
        const target = document.activeElement ?? document.body
        target.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
      } else if (canGoBack) {
        router.history.back()
      } else {
        App.exitApp()
      }
    })
    return () => {
      listener.then((handle) => handle.remove())
    }
  }, [router])
}
