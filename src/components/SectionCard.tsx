import { type PropsWithChildren, type ReactNode } from 'react'

type CardColor = 'blue' | 'cyan' | 'emerald' | 'orange' | 'violet' | 'rose' | 'amber' | 'teal'

interface SectionCardProps extends PropsWithChildren {
  title: string
  subtitle?: string
  eyebrow?: string
  color?: CardColor
  rightSlot?: ReactNode
}

export const SectionCard = ({ title, subtitle, eyebrow, color = 'blue', rightSlot, children }: SectionCardProps) => {
  return (
    <section className={`section-card section-card--${color}`}>
      <span className="section-card__bar" aria-hidden="true" />
      <div className="section-card__shine" aria-hidden="true" />
      <header className="section-card__header">
        <div className="section-card__intro">
          <span className="section-card__eyebrow">{eyebrow || 'ANALYTICS MODULE'}</span>
          <h3>{title}</h3>
          {subtitle ? <p>{subtitle}</p> : null}
        </div>
        {rightSlot ? <div className="section-card__right">{rightSlot}</div> : null}
      </header>
      <div className="section-card__body">{children}</div>
    </section>
  )
}
