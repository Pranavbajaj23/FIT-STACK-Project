export const K_PHOTO    = 'fitstack_profile_photo'
export const K_NAME     = 'fitstack_profile_name'
export const K_EMAIL    = 'fitstack_profile_email'
export const K_HANDLE   = 'fitstack_profile_handle'
export const K_GENDER   = 'fitstack_profile_gender'
export const K_AUTHED   = 'fitstack_authed'
export const K_ID       = 'fitstack_profile_id'

export function load(key: string, fallback = '') {
  try { return localStorage.getItem(key) ?? fallback } catch { return fallback }
}

export function save(key: string, val: string) {
  try { localStorage.setItem(key, val) } catch {}
}

export function remove(key: string) {
  try { localStorage.removeItem(key) } catch {}
}
