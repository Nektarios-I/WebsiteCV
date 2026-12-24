import { ImageResponse } from 'next/og';

import { PERSONAL } from '../../site.config';
import { SITE } from '@/lib/constants';

export const alt = `${PERSONAL.name}, ${PERSONAL.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 88,
        background: '#0c0e11',
        color: '#eceef0',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ fontSize: 100, letterSpacing: -3 }}>{PERSONAL.name}</div>
        <div style={{ fontSize: 38, marginTop: 20 }}>
          {`${PERSONAL.title} at the University of Cyprus`}
        </div>
        <div style={{ fontSize: 38, marginTop: 8, color: '#a0a7af' }}>
          {PERSONAL.tagline}
        </div>
      </div>
      <div style={{ fontSize: 28, color: '#5fd9c4' }}>
        {SITE.url.replace('https://', '')}
      </div>
    </div>,
    size,
  );
}
