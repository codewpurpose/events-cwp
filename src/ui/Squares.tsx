import { cn } from '@/lib/utils'

/** Three small squares in CWP colours: moss, leaf, sand. Decorative. */
export function Squares({ className }: { readonly className?: string }) {
  return (
    <span aria-hidden="true" className={cn('cb-squares', className)}>
      <span className="bg-forest" />
      <span className="bg-leaf" />
      <span className="bg-[#d8c39c]" />
    </span>
  )
}
