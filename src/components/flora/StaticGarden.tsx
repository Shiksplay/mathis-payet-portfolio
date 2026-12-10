import { Bloom } from './Bloom'

/**
 * Fond du hero quand la 3D est absente (WebGL indisponible ou animations
 * reduites) : la meme ambiance, figee. Soleil raye, brume rouge, bouquet.
 */
export function StaticGarden() {
  return (
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden bg-night">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_62%,#5a0612_0%,#1c0307_45%,#070304_80%)]" />
      <div
        className="absolute top-[18%] left-1/2 size-[min(56vw,34rem)] -translate-x-1/2 rounded-full"
        style={{
          background: 'linear-gradient(180deg, #ff3047 0%, #b80f29 60%, #5c0915 100%)',
          maskImage:
            'linear-gradient(180deg, #000 55%, transparent 55% 58%, #000 58% 66%, transparent 66% 70%, #000 70% 77%, transparent 77% 82%, #000 82% 88%, transparent 88% 94%, #000 94%)',
          boxShadow: '0 0 120px 20px rgba(209,20,47,.35)',
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-[42%] bg-gradient-to-t from-night via-night/90 to-transparent" />
      <Bloom kind="peony" variant={0} eager className="absolute -right-[8%] bottom-[-16%] w-[min(44vw,32rem)]" />
      <Bloom kind="amaryllis" variant={0} eager className="absolute -left-[8%] bottom-[4%] w-[min(40vw,26rem)] -rotate-12" />
      <Bloom kind="hibiscus" eager flip className="absolute right-[30%] bottom-[-8%] w-[min(26vw,17rem)] rotate-12 brightness-75" />
    </div>
  )
}
