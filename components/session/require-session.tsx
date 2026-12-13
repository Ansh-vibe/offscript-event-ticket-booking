'use client';

import { usePathname, useRouter } from 'next/navigation';
import { useEffect, type ReactNode } from 'react';
import Link from 'next/link';
import { buttonClass } from '@/components/ui/button';
import { StatePanel } from '@/components/ui/state-panel';
import { useSession } from '@/hooks/use-session';

interface RequireSessionProps {
  children: ReactNode;
  role?: 'ADMIN';
}

// This guard only shapes the UI. Every protected API call is still authorized on the server.
export function RequireSession({ children, role }: RequireSessionProps) {
  const { ready, token, user } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const signedIn = Boolean(token && user);

  useEffect(() => {
    if (ready && !signedIn) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    }
  }, [ready, signedIn, pathname, router]);

  if (!ready) {
    return <StatePanel title="Checking your session" description="One moment while we load your account." />;
  }
  if (!token || !user) {
    return <StatePanel title="Sign in to continue" description="Redirecting you to the sign-in page." />;
  }
  if (role && user.role !== role) {
    return (
      <StatePanel
        tone="error"
        title="Administrator access required"
        description="You need admin privileges to access this page. The API enforces the same rule on every action."
        action={
          <Link href="/" className={buttonClass({ variant: 'outline', size: 'lg' })}>
            Go Home
          </Link>
        }
      />
    );
  }
  return <>{children}</>;
}
