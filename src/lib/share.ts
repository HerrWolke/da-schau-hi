import { Directory, Filesystem } from '@capacitor/filesystem'
import { Share } from '@capacitor/share'
import { isNativeApp } from './platform'

export type ShareOutcome = 'shared' | 'downloaded' | 'cancelled'

/** Opens the share sheet with an image; browsers without file sharing download it instead. */
export async function shareImage(dataUrl: string, fileName: string, title: string): Promise<ShareOutcome> {
  try {
    if (isNativeApp) {
      const { uri } = await Filesystem.writeFile({
        path: fileName,
        data: dataUrl.slice(dataUrl.indexOf(',') + 1),
        directory: Directory.Cache,
      })
      await Share.share({ title, files: [uri], dialogTitle: title })
      return 'shared'
    }
    const blob = await (await fetch(dataUrl)).blob()
    const file = new File([blob], fileName, { type: blob.type })
    if (navigator.canShare?.({ files: [file] })) {
      await navigator.share({ files: [file], title })
      return 'shared'
    }
    const link = document.createElement('a')
    link.href = dataUrl
    link.download = fileName
    link.click()
    return 'downloaded'
  } catch {
    return 'cancelled'
  }
}
