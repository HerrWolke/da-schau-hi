import { Share } from '@capacitor/share'
import { isNativeApp } from './location'

/** Share via the native share sheet in the app, the Web Share API in browsers, or the clipboard. */
export async function shareText(title: string, text: string): Promise<'shared' | 'copied' | 'cancelled'> {
  try {
    if (isNativeApp) {
      await Share.share({ title, text, dialogTitle: title })
      return 'shared'
    }
    if (navigator.share) {
      await navigator.share({ title, text })
      return 'shared'
    }
    await navigator.clipboard.writeText(text)
    return 'copied'
  } catch {
    // The user closed the share sheet, or the clipboard was blocked.
    return 'cancelled'
  }
}
