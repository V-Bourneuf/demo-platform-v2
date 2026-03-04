import React from 'react';
import { useCredentials } from '../context/CredentialsContext';

export default function Sidebar({ views, activeView, onViewChange }) {
  const { creds, setShowSettings } = useCredentials();

  return (
    <aside style={{
      width: 236, flexShrink: 0,
      background: 'rgba(255,255,255,0.02)',
      borderRight: '1px solid rgba(255,255,255,0.06)',
      padding: '24px 14px',
      display: 'flex', flexDirection: 'column',
    }}>
      {/* Logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 32, padding: '0 6px' }}>
        <div style={{
          width: 34, height: 34, borderRadius: 10, flexShrink: 0,
          background: 'linear-gradient(135deg,#0052FF,#00D4FF)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace',
        }}>O</div>
        <div>
          <div style={{ fontSize: 14, fontWeight: 700, letterSpacing: '-0.01em' }}>Okta Demo</div>
          <div style={{ fontSize: 9, color: 'rgba(255,255,255,0.3)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.06em' }}>PLATFORM v2</div>
        </div>
      </div>

      {/* Nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 2, flex: 1 }}>
        {Object.entries(views).map(([key, view]) => {
          if (view === null) {
            return (
              <div key={key} style={{ margin: '8px 6px 6px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: 8 }}>
                <div style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.18)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.12em', paddingLeft: 4 }}>USE CASES</div>
              </div>
            );
          }
          const isActive = activeView === key;
          return (
            <button key={key} onClick={() => onViewChange(key)} style={{
              display: 'flex', alignItems: 'center', gap: 9,
              padding: '9px 10px', borderRadius: 9, border: 'none',
              background: isActive ? 'rgba(15,108,189,0.16)' : 'transparent',
              color: isActive ? '#fff' : 'rgba(255,255,255,0.42)',
              cursor: 'pointer', fontSize: 13,
              fontWeight: isActive ? 600 : 400,
              fontFamily: 'DM Sans, sans-serif',
              textAlign: 'left', transition: 'all 0.15s ease',
              position: 'relative',
            }}
            onMouseEnter={e => { if (!isActive) e.currentTarget.style.background = 'rgba(255,255,255,0.04)'; e.currentTarget.style.color = isActive ? '#fff' : 'rgba(255,255,255,0.65)'; }}
            onMouseLeave={e => { if (!isActive) e.currentTarget.style.background = 'transparent'; e.currentTarget.style.color = isActive ? '#fff' : 'rgba(255,255,255,0.42)'; }}
            >
              {isActive && <div style={{ position:'absolute', left:0, top:'20%', height:'60%', width:3, borderRadius:2, background:'#0F6CBD' }} />}
              <span style={{ fontSize: 14, width: 20, textAlign: 'center' }}>{view.icon}</span>
              {view.label}
            </button>
          );
        })}
      </nav>

      {/* Footer: env + settings */}
      <div style={{ marginTop: 16, padding: '0 4px', display: 'flex', flexDirection: 'column', gap: 8 }}>
        <div style={{
          padding: '10px 12px', borderRadius: 10,
          background: 'rgba(255,255,255,0.03)',
          border: '1px solid rgba(255,255,255,0.05)',
        }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 3 }}>
            <span style={{ fontSize: 9, fontWeight: 700, color: 'rgba(255,255,255,0.25)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em' }}>TENANT</span>
            <button
              onClick={() => setShowSettings(true)}
              title="Configure credentials"
              style={{ background:'none', border:'none', cursor:'pointer', fontSize:13, opacity:0.5, padding:0, lineHeight:1 }}
            >⚙️</button>
          </div>
          <div style={{ fontSize: 11, color: creds.orgUrl ? 'rgba(255,255,255,0.55)' : 'rgba(239,68,68,0.6)', wordBreak:'break-all', lineHeight: 1.4 }}>
            {creds.orgUrl ? creds.orgUrl.replace('https://', '') : 'Not configured — click ⚙️'}
          </div>
        </div>
      </div>
    </aside>
  );
}
