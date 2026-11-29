import { APP_NAME } from '@/components/Wordmark'
import { Button } from '@/components/ui/button'
import { SceneCard } from './MunichScene'
import type { VisitPhotos } from './useVisitPhotos'

/** What slide 1 shows while there are no photos to play: scanning, asking for access, or an illustrated empty state. */
export function RecapPhotos({ visitPhotos: { photos, access, searching, requestAccess } }: { visitPhotos: VisitPhotos }) {
  const accessButton = (label: string) => (
    <Button variant="reward" className="mt-3 h-10 rounded-control px-4 text-[15px] font-semibold" onClick={requestAccess}>
      {label}
    </Button>
  )

  if (photos.length === 0 && searching) {
    return (
      <div aria-busy="true">
        <div className="-mx-page aspect-[4/5] animate-pulse bg-surface-muted motion-reduce:animate-none" />
        <p className="mt-3 text-sm text-muted">Finding your photos from these spots…</p>
      </div>
    )
  }

  if (access === 'prompt') {
    return (
      <SceneCard scene="viewfinder" title="Find your photos">
        <p>Photos you took while at your spots, picked from your gallery. They stay on your phone.</p>
        {accessButton('Allow photo access')}
      </SceneCard>
    )
  }

  if (access === 'denied') {
    return (
      <SceneCard scene="viewfinder" title="Photo access is off">
        <p>To see photos from your visits, allow Photos for {APP_NAME} in your phone’s app settings.</p>
      </SceneCard>
    )
  }

  return (
    <SceneCard scene="viewfinder" title="No photos this month">
      <p>Take a picture at your next spot and it lands right here.</p>
      {access === 'limited' && accessButton('Choose more photos')}
    </SceneCard>
  )
}

export function GalleryNote({ visitPhotos: { access, requestAccess } }: { visitPhotos: VisitPhotos }) {
  if (access !== 'prompt' && access !== 'limited') return null
  return (
    <p className="text-sm text-muted">
      {access === 'prompt' ? 'Photos you took at your spots can show up here too. ' : 'Only the photos you picked are shown. '}
      <button type="button" onClick={requestAccess} className="font-semibold text-reward">
        {access === 'prompt' ? 'Find them in your gallery' : 'Choose more photos'}
      </button>
    </p>
  )
}
