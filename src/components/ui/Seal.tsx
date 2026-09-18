import { useId } from 'react'
import { IMG } from '@/lib/media'
import { cn } from '@/lib/utils'

interface SealProps {
  label?: string
  sub?: string
  text?: string
  className?: string
}

export function Seal({
  label = '85+',
  sub = 'SCA',
  text = '100% PERUANO · CAFÉ DE ESPECIALIDAD · ',
  className,
}: SealProps) {
  const id = useId().replace(/:/g, '')

  return (
    <div
      className={cn(
        'relative grid h-28 w-28 shrink-0 place-items-center rounded-full bg-accent-400 text-ink shadow-lg ring-2 ring-cream/40',
        className,
      )}
      aria-hidden="true"
    >
      <img
        src={IMG.arcs}
        alt=""
        className="pointer-events-none absolute inset-0 h-full w-full rounded-full mix-blend-multiply opacity-40"
      />
      <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full animate-seal">
        <path id={`seal-path-${id}`} d="M50,50 m-36,0 a36,36 0 1,1 72,0 a36,36 0 1,1 -72,0" fill="none" />
        <text className="fill-ink" style={{ fontSize: 8, letterSpacing: 2, fontWeight: 700 }}>
          <textPath href={`#seal-path-${id}`}>
            {text}
            {text}
          </textPath>
        </text>
      </svg>
      <div className="relative grid place-items-center text-center">
        <span className="block font-display text-2xl leading-none font-bold">{label}</span>
        <span className="text-[10px] font-semibold tracking-widest text-ink-soft uppercase">{sub}</span>
      </div>
    </div>
  )
}
