/** Web Vibration API — 앱의 RN Vibration 패턴을 최대한 비슷하게 */

export function vibrateOnce(ms = 40) {
  try {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(ms)
    }
  } catch {
    // ignore — desktop/unsupported
  }
}

export function vibratePulling() {
  try {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return
    // Android-style pattern mirrored from FE GachaScreen
    navigator.vibrate([0, 35, 70, 35, 70, 35, 70, 45, 70, 55])
  } catch {
    // ignore
  }
}

export function vibrateSuccess() {
  try {
    if (typeof navigator === 'undefined' || !navigator.vibrate) return
    navigator.vibrate([0, 25, 40, 55])
  } catch {
    // ignore
  }
}

export function vibrateTap() {
  vibrateOnce(18)
}
