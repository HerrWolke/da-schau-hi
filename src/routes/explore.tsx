import { createFileRoute } from '@tanstack/react-router'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Archive } from '@/features/explore/Archive'
import { Favourites } from '@/features/explore/Favourites'

export const Route = createFileRoute('/explore')({
  component: ExplorePage,
})

const triggerStyle =
  'h-full text-[15px] font-semibold text-muted data-active:text-brand after:bg-brand group-data-horizontal/tabs:after:bottom-[-1px]'

function ExplorePage() {
  return (
    <Tabs defaultValue="favourites" className="gap-section">
      <TabsList variant="line" className="-mx-page w-[calc(100%+2*var(--spacing-page))] border-b border-subtle px-page py-0 group-data-horizontal/tabs:h-11">
        <TabsTrigger value="favourites" className={triggerStyle}>
          Favourites
        </TabsTrigger>
        <TabsTrigger value="archive" className={triggerStyle}>
          Archive
        </TabsTrigger>
      </TabsList>
      <TabsContent value="favourites">
        <Favourites />
      </TabsContent>
      <TabsContent value="archive">
        <Archive />
      </TabsContent>
    </Tabs>
  )
}
