// Data files added in the Input tab are kept in this browser (IndexedDB), so they are still there after a
// refresh. They never leave this computer. Each account, and guests, have their own list.
export type DataFile = { name: string; data: Uint8Array };

const STORE = 'data-files';
let database: Promise<IDBDatabase> | null = null;

function open(): Promise<IDBDatabase> {
  return database ??= new Promise((resolve, reject) => {
    const request = indexedDB.open('pyde', 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => { database = null; reject(request.error); };
  });
}

const ownerKey = (userId: string) => userId || 'guest';

export async function loadDataFiles(userId: string): Promise<DataFile[]> {
  try {
    const db = await open();
    return await new Promise((resolve, reject) => {
      const request = db.transaction(STORE).objectStore(STORE).get(ownerKey(userId));
      request.onsuccess = () => resolve(Array.isArray(request.result) ? request.result : []);
      request.onerror = () => reject(request.error);
    });
  } catch {
    return []; // private browsing or storage turned off: the files only last for this page
  }
}

/** Resolves false when the browser would not keep them, for example when the disk is full. */
export async function saveDataFiles(userId: string, files: DataFile[]): Promise<boolean> {
  try {
    const db = await open();
    return await new Promise(resolve => {
      const done = db.transaction(STORE, 'readwrite');
      done.objectStore(STORE).put(files.map(({ name, data }) => ({ name, data: data.byteLength === data.buffer.byteLength ? data : data.slice() })), ownerKey(userId));
      done.oncomplete = () => resolve(true);
      done.onerror = done.onabort = () => resolve(false);
    });
  } catch {
    return false;
  }
}
