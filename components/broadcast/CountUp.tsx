/** Display the actual business fact from the first frame. */
export function CountUp({ to, className }: { to: number; className?: string }) {
  return <b className={className} data-count>{to}</b>;
}
