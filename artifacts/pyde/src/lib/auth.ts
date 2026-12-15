import { useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';

// Clerk sign-in is optional. Without a publishable key (e.g. when running locally
// outside Replit) the app runs in single-user mode with no sign-in.
// Only enable Clerk when a key is explicitly configured: publishableKeyFromHost would
// otherwise derive a bogus key from any hostname (e.g. "clerk.127.0.0.1").
const configuredKey: string | undefined = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY || undefined;
export const clerkPubKey = configuredKey
  ? publishableKeyFromHost(window.location.hostname, configuredKey)
  : undefined;
export const clerkEnabled = Boolean(clerkPubKey);

export function useIsSignedIn(): boolean {
  // clerkEnabled is fixed for the lifetime of the page, so the hook order is stable.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return clerkEnabled ? Boolean(useUser().isSignedIn) : false;
}

// Without Clerk there are no accounts, so attaching files needs no sign-in.
export function useCanAttachFiles(): boolean {
  const isSignedIn = useIsSignedIn();
  return !clerkEnabled || isSignedIn;
}
