import { useEffect, useState } from 'react';
import { useAccount } from '@/lib/account';

// The project manual is shown only to pyDE's author. Accounts are Gmail addresses, each signed up
// once with a password, and the address is kept here only as a SHA-256 fingerprint, so it is not
// written out in this public code.
const AUTHOR_FINGERPRINT = '702fd703a64aba6f706276feb26294e1c19a15fc8b8c516ea4fc80eb63f1ad66';

async function fingerprint(text: string): Promise<string> {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text.trim().toLowerCase()));
  return Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, '0')).join('');
}

/** True when the signed-in account is the author's, false when not, null while it is checked. */
export function useIsAuthor(): boolean | null {
  const username = useAccount().user?.username ?? '';
  const [result, setResult] = useState<{ username: string; author: boolean } | null>(null);
  useEffect(() => {
    if (!username || !crypto.subtle) return;
    let live = true;
    fingerprint(username).then(found => { if (live) setResult({ username, author: found === AUTHOR_FINGERPRINT }); }, () => { if (live) setResult({ username, author: false }); });
    return () => { live = false; };
  }, [username]);
  if (!username || !crypto.subtle) return false;
  return result?.username === username ? result.author : null;
}
