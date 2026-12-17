import { ImageResponse } from 'next/og'
import { NextRequest } from 'next/server'

export const runtime = 'edge'

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const title = searchParams.get('title') || 'PC Navigator'
  const site = (searchParams.get('site') || 'PC Navigator').slice(0, 40)
  const description = searchParams.get('description') || 'Technology Solutions & Creative Services'

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'flex-start',
          background: 'linear-gradient(135deg, #eff6ff 0%, #f5f3ff 50%, #faf5ff 100%)',
          padding: '80px',
          fontFamily: 'sans-serif',
        }}
      >
        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '40px' }}>
          <div style={{
            width: '56px', height: '56px', borderRadius: '14px',
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: 'white', fontSize: '20px', fontWeight: 'bold',
          }}>{site.split(' ').map(word => word[0]).join('').slice(0, 2).toUpperCase()}</div>
          <span style={{ fontSize: '24px', fontWeight: 'bold', color: '#111827' }}>{site}</span>
        </div>

        <h1 style={{ fontSize: '56px', fontWeight: '800', color: '#111827', margin: '0 0 20px', lineHeight: 1.2, maxWidth: '900px' }}>{title}</h1>
        <p style={{ fontSize: '24px', color: '#6b7280', margin: 0, maxWidth: '800px' }}>{description}</p>

        {/* Bottom bar */}
        <div style={{
          position: 'absolute', bottom: '80px', left: '80px', right: '80px',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          borderTop: '1px solid #e5e7eb', paddingTop: '24px',
        }}>
          <span style={{ color: '#9ca3af', fontSize: '18px' }}>{new URL(req.url).host}</span>
          <div style={{
            background: 'linear-gradient(135deg, #2563eb, #7c3aed)',
            color: 'white', padding: '10px 24px', borderRadius: '50px', fontSize: '16px', fontWeight: '600'
          }}>Hire Me →</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 }
  )
}
