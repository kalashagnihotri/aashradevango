(() => {
  const { page: path, proof } = document.currentScript.dataset
  if (!path || !proof || window.top !== window || navigator.globalPrivacyControl || navigator.doNotTrack === '1') return
  if (location.pathname !== path) return

  function source() {
    if (!document.referrer) return 'direct'
    const referrer = new URL(document.referrer)
    if (referrer.origin === location.origin) return 'direct'
    const domain = referrer.hostname
    if (/(^|\.)google\.(com|co\.in|co\.uk|ca|de|fr|com\.au|co\.jp)$/.test(domain) || /(^|\.)(bing\.com|duckduckgo\.com|search\.yahoo\.com|ecosia\.org)$/.test(domain)) return 'search'
    if (/(^|\.)(facebook\.com|instagram\.com|linkedin\.com|reddit\.com|youtube\.com|x\.com|t\.co|threads\.net|tiktok\.com)$/.test(domain)) return 'social'
    return 'referral'
  }

  function record() {
    let visit = false
    try {
      const key = 'asf-last-page-view'
      const now = Date.now()
      const lastVisit = Number(sessionStorage.getItem(key))
      visit = !lastVisit || now - lastVisit >= 30 * 60 * 1000
      sessionStorage.setItem(key, String(now))
    } catch {
      // Browsers without session storage can still report views.
    }
    void fetch('/api/site-traffic', {
      method: 'POST', credentials: 'omit', keepalive: true, referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ path, proof, source: visit ? source() : 'direct', visit }),
    }).catch(() => {})
  }

  if (document.visibilityState === 'visible') record()
  else document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') record()
  }, { once: true })
})()
