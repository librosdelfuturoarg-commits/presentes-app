import { describe, expect, it } from 'vitest'
import { androidChromeIntent, detectInApp } from '../../src/utils/inAppBrowser'

const IG_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Instagram 320.0.0.0 (iPhone14,5; iOS 17_5)'
const FB_ANDROID = 'Mozilla/5.0 (Linux; Android 14; SM-A546E) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/120.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0.0.0;]'
const CHROME = 'Mozilla/5.0 (Linux; Android 14; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36'
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1'

describe('navegadores internos de apps', () => {
  it('detecta Instagram y Facebook, con el sistema', () => {
    expect(detectInApp(IG_IOS)).toEqual({ app: 'Instagram', android: false, ios: true })
    expect(detectInApp(FB_ANDROID)).toEqual({ app: 'Facebook', android: true, ios: false })
  })
  it('no marca Chrome ni Safari', () => {
    expect(detectInApp(CHROME)).toBeNull()
    expect(detectInApp(SAFARI)).toBeNull()
  })
  it('arma el link para abrir en Chrome en Android', () => {
    expect(androidChromeIntent('https://app.presentes.com.ar/#activar')).toBe(
      'intent://app.presentes.com.ar/#activar#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=https%3A%2F%2Fapp.presentes.com.ar%2F%23activar;end',
    )
  })
})
