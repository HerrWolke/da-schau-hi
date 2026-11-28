/**
 * Downscale a camera photo to a small JPEG data URL so it fits in localStorage
 * (~30–60 KB each). Photos never leave the device.
 */
export async function compressPhoto(file: File, maxSide = 640, quality = 0.6): Promise<string> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', quality)
}
