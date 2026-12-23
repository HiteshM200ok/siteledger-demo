export function SampleTag() {
  return <span className="sample-tag">Sample</span>;
}

export function LossPill({ small = false }: { small?: boolean }) {
  return <span className={`loss-pill${small ? ' loss-pill--small' : ''}`}>Loss</span>;
}
