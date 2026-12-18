'use client';
export default function CookieLink({ label }: { label: string }) {
  return <a href="#" onClick={(e) => { e.preventDefault(); window.dispatchEvent(new Event('hmh-cookie-open')); }}>{label}</a>;
}
