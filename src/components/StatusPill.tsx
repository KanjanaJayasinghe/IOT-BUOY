interface StatusPillProps {
  kind: 'safe' | 'moderate' | 'risk' | 'info'
  label: string
}

export const StatusPill = ({ kind, label }: StatusPillProps) => {
  return <span className={`status-pill status-pill--${kind}`}>{label}</span>
}
