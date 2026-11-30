import { useMemo } from 'react'

const KEY = 'ps_session_key'

function createKey() {
  try {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) {
      return crypto.randomUUID().replace(/-/g, '')
    }
  } catch {
    /* ignore */
  }
  return `sk_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 12)}`
}

/**
 * Mã phiên duy nhất (lưu localStorage) dùng cho phân tích hành vi:
 * ghi nhận lượt xem, "đã xem gần đây", ghi log tìm kiếm.
 */
export function useSessionKey() {
  return useMemo(() => {
    try {
      let key = localStorage.getItem(KEY)
      if (!key) {
        key = createKey()
        localStorage.setItem(KEY, key)
      }
      return key
    } catch {
      return createKey()
    }
  }, [])
}

export function getSessionKey() {
  try {
    let key = localStorage.getItem(KEY)
    if (!key) {
      key = createKey()
      localStorage.setItem(KEY, key)
    }
    return key
  } catch {
    return ''
  }
}

export default useSessionKey
