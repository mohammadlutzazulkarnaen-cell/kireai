/**
 * Guest sessions in the Express build.
 *
 * The server creates an ephemeral account and, because guest uploads must leave
 * no trace, the API wipes that account's documents and analyses when the guest
 * signs out or when the page is closed.
 *
 * The pages build has no server: there, the guest session and its data live in
 * memory in lib/local/backend.js, and this module is only used for the notice.
 */
export const GUEST_FLAG_KEY = 'kireai.guest';

export const GUEST_NOTICE =
  'Jika Anda login sebagai tamu, pekerjaan Anda tidak akan tersimpan di database, jadi tidak ada jejak history. File dan hasil akan hilang pada saat website ditutup.';

export function readGuestFlag() {
  try {
    return sessionStorage.getItem(GUEST_FLAG_KEY) === '1';
  } catch {
    return false;
  }
}

export function writeGuestFlag(value) {
  try {
    if (value) sessionStorage.setItem(GUEST_FLAG_KEY, '1');
    else sessionStorage.removeItem(GUEST_FLAG_KEY);
  } catch {
    /* storage unavailable: the guest notice simply does not persist */
  }
}

export function clearGuestData({ keepalive = false } = {}) {
  writeGuestFlag(false);
  try {
    fetch('/api/auth/guest', {
      method: 'DELETE',
      credentials: 'include',
      keepalive,
    }).catch(() => {});
  } catch {
    /* best effort: the next guest visit also purges leftovers */
  }
}
