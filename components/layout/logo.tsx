import Link from 'next/link';
import { TicketIcon } from '@/components/ui/icons';

export function Logo({ dark = false }: { dark?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-center gap-2.5" aria-label="OFFSCRIPT home">
      <span className="btn-gradient flex h-10 w-10 -rotate-6 items-center justify-center rounded-xl text-white transition duration-300 group-hover:rotate-0">
        <TicketIcon className="h-6 w-6" />
      </span>
      <span className={`text-lg font-extrabold tracking-tight ${dark ? 'text-white' : 'text-ink'}`}>OFFSCRIPT</span>
    </Link>
  );
}
