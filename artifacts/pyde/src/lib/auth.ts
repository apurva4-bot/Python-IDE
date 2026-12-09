import { useUser } from '@clerk/react';
import { publishableKeyFromHost } from '@clerk/react/internal';

// Clerk sign-in is optional. Without a publishable key (e.g. when running locally
// outside Replit) the app runs in single-user mode with no sign-in.
export const clerkPubKey = publishableKeyFromHost(window.location.hostname, import.meta.env.VITE_CLERK_PUBLISHABLE_KEY);
export const clerkEnabled = Boolean(clerkPubKey);

export function useIsSignedIn(): boolean {
  // clerkEnabled is fixed for the lifetime of the page, so the hook order is stable.
  // eslint-disable-next-line react-hooks/rules-of-hooks
  return clerkEnabled ? Boolean(useUser().isSignedIn) : false;
}
