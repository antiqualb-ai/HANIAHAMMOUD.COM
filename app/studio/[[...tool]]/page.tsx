import { NextStudio } from 'next-sanity/studio';
import config from '@/sanity.config';
import { sanityEnabled } from '@/sanity/env';

export const dynamic = 'force-static';
export { metadata, viewport } from 'next-sanity/studio';

export default function StudioPage() {
  if (!sanityEnabled) {
    return (
      <main style={{ fontFamily: 'system-ui', padding: 40, maxWidth: 640 }}>
        <h1>Editing studio not connected yet</h1>
        <p>Set NEXT_PUBLIC_SANITY_PROJECT_ID (and optionally NEXT_PUBLIC_SANITY_DATASET) in Vercel, then redeploy. See README, section “Editing content”.</p>
      </main>
    );
  }
  return <NextStudio config={config} />;
}
