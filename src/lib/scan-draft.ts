import type { ScanImage, ScanPhoto } from './document-scan';
import { uid } from './uid';

const SESSION_KEY = 'privapdf.scanDraft';
const STORE = 'pages';
const DRAFT_LIFETIME = 24 * 60 * 60 * 1000;
let openedInDocument = false;

export type ScanDraftPage = ScanPhoto & Pick<ScanImage, 'quad' | 'filter'> & {
  position: number;
  rotation: number;
  size: number;
};
export type PendingScanPhoto = { position: number; file: File };
type DraftEntry = ScanDraftPage | PendingScanPhoto;
type StoredEntry = DraftEntry & { session: string; expiresAt: number };

export type ScanDraftStore = ReturnType<typeof openScanDraft>;

export function openScanDraft() {
  const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
  const existing = openedInDocument || navigation?.type === 'reload'
    ? sessionStorage.getItem(SESSION_KEY) : null;
  const sessionId = existing ?? uid();
  if (!existing) sessionStorage.setItem(SESSION_KEY, sessionId);
  openedInDocument = true;

  let connection: IDBDatabase | undefined;
  const database = new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('privapdf-scan-drafts', 1);
    request.onupgradeneeded = () => {
      const store = request.result.createObjectStore(STORE, { keyPath: ['session', 'position'] });
      store.createIndex('session', 'session');
      store.createIndex('expiresAt', 'expiresAt');
    };
    request.onerror = () => reject(request.error);
    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => db.close();
      connection = db;
      resolve(db);
    };
  });

  function write(action: (store: IDBObjectStore) => void, commit = false) {
    const begin = (db: IDBDatabase) => new Promise<void>((resolve, reject) => {
      const transaction = db.transaction(STORE, 'readwrite', { durability: 'strict' });
      transaction.oncomplete = () => resolve();
      transaction.onabort = () => reject(transaction.error);
      try {
        action(transaction.objectStore(STORE));
        if (commit) transaction.commit?.();
      } catch (error) {
        transaction.abort();
        reject(error);
      }
    });
    return connection ? begin(connection) : database.then(begin);
  }

  return {
    async load(): Promise<DraftEntry[]> {
      await write((store) => {
        const expired = store.index('expiresAt').openKeyCursor(IDBKeyRange.upperBound(Date.now()));
        expired.onsuccess = () => {
          const cursor = expired.result;
          if (!cursor) return;
          store.delete(cursor.primaryKey);
          cursor.continue();
        };
      });
      const db = await database;
      return new Promise<DraftEntry[]>((resolve, reject) => {
        const request = db.transaction(STORE).objectStore(STORE).index('session').getAll(sessionId);
        request.onerror = () => reject(request.error);
        request.onsuccess = () => resolve((request.result as StoredEntry[])
          .map(({ session: _session, expiresAt: _expiresAt, ...entry }) => entry));
      });
    },
    save(entries: readonly DraftEntry[]) {
      const expiresAt = Date.now() + DRAFT_LIFETIME;
      return write((store) => {
        for (const entry of entries) store.put({ ...entry, session: sessionId, expiresAt });
      });
    },
    remove(position: number) {
      return write((store) => { store.delete([sessionId, position]); });
    },
    async discard() {
      try {
        if (sessionStorage.getItem(SESSION_KEY) === sessionId) sessionStorage.removeItem(SESSION_KEY);
      } finally {
        try {
          await write((store) => { store.delete(IDBKeyRange.bound([sessionId, 0], [sessionId, Number.MAX_SAFE_INTEGER])); }, true);
        } finally {
          const db = await database;
          db.close();
        }
      }
    },
    close() {
      void database.then((db) => db.close(), () => {});
    },
  };
}
