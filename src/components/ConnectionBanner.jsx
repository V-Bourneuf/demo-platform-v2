import React from 'react';
import { useOktaConnection } from '../hooks/useOktaData';
import { useCredentials }    from '../context/CredentialsContext';

export default function ConnectionBanner() {
  const { connected, loading, orgName, error } = useOktaConnection();
  const { creds, setShowSettings } = useCredentials();

  if (!creds.orgUrl) {
    return (
      <div style={{ padding:'12px 18px', borderRadius:10, background:'rgba(15,108,189,0.07)', border:'1px solid rgba(15,108,189,0.2)', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
        <span style={{ fontSize:13, color:'rgba(255,255,255,0.5)' }}>No tenant configured</span>
        <button onClick={() => setShowSettings(true)} style={{ padding:'6px 14px', borderRadius:7, border:'1px solid rgba(15,108,189,0.4)', background:'rgba(15,108,189,0.12)', color:'#0F6CBD', fontSize:12, fontWeight:600, cursor:'pointer' }}>
          Connect to Okta ⚙️
        </button>
      </div>
    );
  }

  if (loading) return (
    <div style={{ padding:'9px 16px', borderRadius:9, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.07)', marginBottom:20, display:'flex', alignItems:'center', gap:9, fontSize:13, color:'rgba(255,255,255,0.4)' }}>
      <div style={{ width:7, height:7, borderRadius:'50%', background:'#F59E0B', animation:'pulse-glow 1.5s infinite' }} />
      Connecting…
    </div>
  );

  if (!connected) return (
    <div style={{ padding:'12px 18px', borderRadius:10, background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.2)', marginBottom:20, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
      <div style={{ display:'flex', alignItems:'center', gap:9 }}>
        <div style={{ width:7, height:7, borderRadius:'50%', background:'#EF4444' }} />
        <span style={{ fontSize:13, color:'#EF4444', fontWeight:600 }}>Connection failed</span>
        {error && <span style={{ fontSize:11, color:'rgba(239,68,68,0.6)', fontFamily:'JetBrains Mono, monospace' }}>— {error}</span>}
      </div>
      <button onClick={() => setShowSettings(true)} style={{ padding:'5px 12px', borderRadius:7, border:'1px solid rgba(239,68,68,0.3)', background:'rgba(239,68,68,0.1)', color:'#EF4444', fontSize:11, fontWeight:600, cursor:'pointer' }}>
        Update ⚙️
      </button>
    </div>
  );

  return (
    <div style={{ padding:'8px 16px', borderRadius:9, background:'rgba(34,197,94,0.05)', border:'1px solid rgba(34,197,94,0.14)', marginBottom:20, display:'flex', alignItems:'center', gap:9, fontSize:13 }}>
      <div style={{ width:7, height:7, borderRadius:'50%', background:'#22C55E', boxShadow:'0 0 8px rgba(34,197,94,0.5)' }} />
      <span style={{ color:'rgba(255,255,255,0.5)' }}>Connected to</span>
      <span style={{ fontWeight:600 }}>{orgName}</span>
    </div>
  );
}
