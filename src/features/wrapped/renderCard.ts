import { toJpeg } from 'html-to-image'

/** Story size, the format Instagram, WhatsApp status and friends expect. */
const SHARE_WIDTH = 1080

export function renderCard(card: HTMLElement): Promise<string> {
  return toJpeg(card, {
    pixelRatio: SHARE_WIDTH / card.offsetWidth,
    quality: 0.92,
    backgroundColor: getComputedStyle(card).backgroundColor,
    style: { borderRadius: '0' },
  })
}
