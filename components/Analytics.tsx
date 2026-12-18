'use client';
import Script from 'next/script';
import { useEffect, useState } from 'react';

const DOMAIN = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
/** Cookieless Plausible analytics, loaded only after the visitor accepts "all" in the cookie dialog. */
export default function Analytics() {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    try { setOk(JSON.parse(localStorage.getItem('hmh-consent') || 'null') === 'all'); } catch {}
    const f = (e: Event) => setOk((e as CustomEvent).detail === 'all');
    window.addEventListener('hmh-consent', f);
    return () => window.removeEventListener('hmh-consent', f);
  }, []);
  if (!DOMAIN || !ok) return null;
  return <Script defer data-domain={DOMAIN} src="https://plausible.io/js/script.js" strategy="afterInteractive" />;
}
