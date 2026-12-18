'use client';
import Script from 'next/script';
import { useEffect, useRef } from 'react';

declare global { interface Window { turnstile?: { render: (el: HTMLElement, o: Record<string, unknown>) => string } } }
const KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

/** Cloudflare Turnstile anti-spam. Renders nothing until a site key is configured. */
export default function Turnstile({ onToken }: { onToken: (t: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const done = useRef(false);
  const render = () => {
    if (done.current || !ref.current || !window.turnstile || !KEY) return;
    done.current = true;
    window.turnstile.render(ref.current, { sitekey: KEY, callback: onToken, appearance: 'interaction-only' });
  };
  useEffect(render);
  if (!KEY) return null;
  return <><Script src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit" strategy="afterInteractive" onLoad={render} /><div ref={ref} /></>;
}
