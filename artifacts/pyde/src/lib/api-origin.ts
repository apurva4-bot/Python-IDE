// The API may be on another domain than the website (VITE_API_URL); empty means the same one.
export const apiOrigin: string = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '');
