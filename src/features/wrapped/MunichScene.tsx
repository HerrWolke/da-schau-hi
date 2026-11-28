import type { ReactNode } from 'react'

const towerWindows = 'M134 72h4v14h-4Zm0 24h4v14h-4Zm44-24h4v14h-4Zm0 24h4v14h-4Z'

/** Frauenkirche, Alter Peter and gabled roofs as flat silhouettes, with a gold accent layered on top. */
function Skyline({ accent }: { accent: ReactNode }) {
  return (
    <svg viewBox="0 0 320 160" aria-hidden="true" className="block w-full">
      <circle cx="262" cy="42" r="16" className="fill-reward" />
      <g className="fill-brand-strong">
        <path d="M14 140v-32l16-14 16 14v32Zm36 0v-24l14-12 14 12v24Z" />
        <path
          fillRule="evenodd"
          d={`M128 140V60c0-16 10-22 10-30 0 8 10 14 10 30v28l12-12 12 12V60c0-16 10-22 10-30 0 8 10 14 10 30v80Z${towerWindows}`}
        />
        <path d="M137 18h2v12h-2Zm44 0h2v12h-2Z" />
        <path d="M232 140V74c0-9 8-12 8-20 0 8 8 11 8 20v66Zm7-86c0-5 1-8 1-12 0 4 1 7 1 12Z" />
        <path d="M256 140v-28l16-12 16 12v28Zm34 0v-22l14-10 14 10v22Z" />
        <path d="M0 138h320v22H0Z" />
      </g>
      {accent}
    </svg>
  )
}

const viewfinder = (
  <path
    d="M106 30V18h14M214 30V18h-14M106 120v12h14M214 120v12h-14"
    fill="none"
    strokeWidth="5"
    className="stroke-reward"
  />
)

const longWayHome = (
  <g className="text-reward">
    <path
      d="M8 152c40-10 52 4 92-4s58-14 96-8 50 4 80-12"
      fill="none"
      stroke="currentColor"
      strokeWidth="4"
      strokeDasharray="2 8"
      strokeLinecap="round"
    />
    <path
      fill="currentColor"
      fillRule="evenodd"
      d="M292 104a12 12 0 0 0-12 12c0 9 12 22 12 22s12-13 12-22a12 12 0 0 0-12-12Zm0 16.5a4.5 4.5 0 1 1 0-9 4.5 4.5 0 0 1 0 9Z"
    />
  </g>
)

type Scene = 'viewfinder' | 'route'

export function MunichSkyline({ scene }: { scene: Scene }) {
  return <Skyline accent={scene === 'viewfinder' ? viewfinder : longWayHome} />
}

export function SceneCard({ scene, title, children }: { scene: Scene; title: string; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-card bg-brand bg-rauten text-on-brand">
      <div className="pt-card">
        <MunichSkyline scene={scene} />
      </div>
      <div className="p-card pt-3">
        <p className="font-display text-xl leading-tight">{title}</p>
        <div className="mt-1 text-[15px] text-on-brand-muted">{children}</div>
      </div>
    </div>
  )
}
