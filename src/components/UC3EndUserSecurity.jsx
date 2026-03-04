import React, { useState, useMemo } from 'react';
import { useUsers, useUserDetail } from '../hooks/useOktaData';

const C = { blue:'#0F6CBD', green:'#22C55E', amber:'#F59E0B', red:'#EF4444', purple:'#9C27B0', orange:'#E65100' };

function Card({ children, style }) {
  return <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:14, padding:20, ...style }}>{children}</div>;
}
function Label({ children }) {
  return <div style={{ fontSize:10, fontWeight:700, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.1em', marginBottom:10 }}>{children}</div>;
}

const AUTH_FLOW = [
  { icon:'🔑', label:'Login Attempt', sub:'Username + Password', color:C.blue   },
  { icon:'🧠', label:'Risk Engine',   sub:'Context + Behavior',   color:C.amber  },
  { icon:'📋', label:'Policy Eval',   sub:'Sign-on policy',       color:C.purple },
  { icon:'✅', label:'Outcome',       sub:'Allow / Challenge / Deny', color:C.green },
];

function AuthFlow() {
  return (
    <Card>
      <Label>CONTEXT-AWARE AUTHENTICATION FLOW</Label>
      <div style={{ display:'flex', alignItems:'center', overflowX:'auto', paddingBottom:4 }}>
        {AUTH_FLOW.map((node,i)=>(
          <React.Fragment key={i}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0, minWidth:100 }}>
              <div style={{ width:52, height:52, borderRadius:'50%', background:`${node.color}18`, border:`2px solid ${node.color}55`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{node.icon}</div>
              <div style={{ fontSize:11, fontWeight:600, color:'#fff', textAlign:'center', lineHeight:1.3 }}>{node.label}</div>
              <div style={{ fontSize:9, color:'rgba(255,255,255,0.35)', textAlign:'center', fontFamily:'JetBrains Mono, monospace' }}>{node.sub}</div>
            </div>
            {i<AUTH_FLOW.length-1 && (
              <div style={{ flex:1, minWidth:20, display:'flex', alignItems:'center', paddingBottom:28 }}>
                <div style={{ height:2, flex:1, background:`linear-gradient(90deg, ${AUTH_FLOW[i].color}88, ${AUTH_FLOW[i+1].color}88)` }} />
                <div style={{ width:0, height:0, borderTop:'5px solid transparent', borderBottom:'5px solid transparent', borderLeft:`7px solid ${AUTH_FLOW[i+1].color}88`, marginLeft:-1 }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
      {/* Branch outcomes */}
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:10, marginTop:20, paddingTop:16, borderTop:'1px solid rgba(255,255,255,0.05)' }}>
        {[
          { label:'Low Risk',    outcome:'1FA Allowed',    color:C.green,  icon:'🟢' },
          { label:'Medium Risk', outcome:'MFA Challenge',  color:C.amber,  icon:'🟡' },
          { label:'High Risk',   outcome:'Access Denied',  color:C.red,    icon:'🔴' },
        ].map(b=>(
          <div key={b.label} style={{ padding:'10px 14px', borderRadius:10, background:`${b.color}08`, border:`1px solid ${b.color}22`, textAlign:'center' }}>
            <div style={{ fontSize:18, marginBottom:4 }}>{b.icon}</div>
            <div style={{ fontSize:11, fontWeight:600, color:b.color }}>{b.outcome}</div>
            <div style={{ fontSize:10, color:'rgba(255,255,255,0.35)', marginTop:2 }}>{b.label}</div>
          </div>
        ))}
      </div>
    </Card>
  );
}

function riskLevel(log) {
  const risk = log.debugContext?.debugData?.risk?.level || log.securityContext?.isProxy;
  if (risk === 'HIGH')   return 'HIGH';
  if (risk === 'MEDIUM') return 'MEDIUM';
  if (risk)              return 'LOW';
  return null;
}

function RiskSummary({ logs }) {
  const authLogs = logs.filter(l=>l.category?.phase==='AMFA'||l.category?.phase==='SSO');
  const counts   = { HIGH:0, MEDIUM:0, LOW:0 };
  authLogs.forEach(l=>{ const r=riskLevel(l); if(r) counts[r]++; });
  const denied = authLogs.filter(l=>l.outcome?.result==='FAILURE'||l.outcome?.result==='DENY').length;
  return (
    <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12, marginBottom:20 }}>
      {[
        { label:'Auth Events',  value:authLogs.length, color:C.blue,   bg:'rgba(15,108,189,0.08)' },
        { label:'High Risk',    value:counts.HIGH,     color:C.red,    bg:'rgba(239,68,68,0.08)'  },
        { label:'MFA Triggered',value:counts.MEDIUM,   color:C.amber,  bg:'rgba(245,158,11,0.08)' },
        { label:'Denied',       value:denied,          color:C.purple, bg:'rgba(156,39,176,0.08)' },
      ].map(stat=>(
        <div key={stat.label} style={{ padding:'14px 18px', borderRadius:12, background:stat.bg, border:`1px solid ${stat.color}22` }}>
          <div style={{ fontSize:24, fontWeight:700, color:stat.color, marginBottom:2 }}>{stat.value}</div>
          <div style={{ fontSize:11, color:'rgba(255,255,255,0.45)' }}>{stat.label}</div>
        </div>
      ))}
    </div>
  );
}

function AuthTimeline({ logs }) {
  const authLogs = logs.filter(l=>l.category?.phase==='AMFA'||l.category?.phase==='SSO').slice(0,15);
  const riskColor = r => r==='HIGH'?C.red : r==='MEDIUM'?C.amber : C.green;
  const outcomeColor = o => o==='SUCCESS'||o==='ALLOW'?C.green : o==='CHALLENGE'?C.amber : C.red;
  return (
    <Card>
      <Label>AUTH EVENT TIMELINE</Label>
      {authLogs.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No authentication events found for this user</div> : (
        <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
          {authLogs.map(log=>{
            const risk    = riskLevel(log);
            const outcome = log.outcome?.result;
            const ip      = log.client?.ipAddress;
            const city    = log.client?.geographicalContext?.city;
            const browser = log.client?.userAgent?.browser;
            return (
              <div key={log.uuid} style={{ padding:'10px 14px', borderRadius:10, background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.05)', borderLeft:`3px solid ${C.purple}` }}>
                <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:5, flexWrap:'wrap' }}>
                  <span style={{ fontSize:10, color:'rgba(255,255,255,0.35)', fontFamily:'JetBrains Mono, monospace' }}>{new Date(log.published).toLocaleString()}</span>
                  {risk    && <span style={{ padding:'1px 7px', borderRadius:5, fontSize:9, fontWeight:700, background:`${riskColor(risk)}22`, color:riskColor(risk), fontFamily:'JetBrains Mono, monospace' }}>{risk} RISK</span>}
                  {outcome && <span style={{ padding:'1px 7px', borderRadius:5, fontSize:9, fontWeight:700, background:`${outcomeColor(outcome)}18`, color:outcomeColor(outcome), fontFamily:'JetBrains Mono, monospace' }}>{outcome}</span>}
                </div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.7)', marginBottom:4 }}>{log.displayMessage}</div>
                <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
                  {ip     && <span style={{ fontSize:10, color:'rgba(255,255,255,0.35)', fontFamily:'JetBrains Mono, monospace' }}>📍 {ip}</span>}
                  {city   && <span style={{ fontSize:10, color:'rgba(255,255,255,0.35)' }}>🌍 {city}</span>}
                  {browser && <span style={{ fontSize:10, color:'rgba(255,255,255,0.35)' }}>🖥 {browser}</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function DeviceSignals({ logs }) {
  const authLogs = logs.filter(l=>l.client);
  const ips      = [...new Set(authLogs.map(l=>l.client?.ipAddress).filter(Boolean))];
  const cities   = [...new Set(authLogs.map(l=>l.client?.geographicalContext?.city).filter(Boolean))];
  const browsers = [...new Set(authLogs.map(l=>l.client?.userAgent?.browser).filter(Boolean))];
  const os       = [...new Set(authLogs.map(l=>l.client?.userAgent?.os).filter(Boolean))];

  const items = [
    { label:'Unique IPs',      values:ips,      color:C.blue   },
    { label:'Locations',       values:cities,   color:C.green  },
    { label:'Browsers',        values:browsers, color:C.amber  },
    { label:'OS Platforms',    values:os,        color:C.purple },
  ];

  return (
    <Card>
      <Label>DEVICE &amp; NETWORK SIGNALS</Label>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        {items.map(item=>(
          <div key={item.label} style={{ padding:'12px 14px', borderRadius:10, background:'rgba(255,255,255,0.02)', border:`1px solid ${item.color}18` }}>
            <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:8 }}>
              <div style={{ width:8, height:8, borderRadius:'50%', background:item.color }} />
              <span style={{ fontSize:11, fontWeight:600, color:item.color }}>{item.label}</span>
              <span style={{ fontSize:20, fontWeight:700, color:item.color, marginLeft:'auto' }}>{item.values.length}</span>
            </div>
            <div style={{ display:'flex', flexWrap:'wrap', gap:4 }}>
              {item.values.slice(0,5).map(v=>(
                <span key={v} style={{ padding:'2px 7px', borderRadius:5, fontSize:10, background:`${item.color}12`, color:'rgba(255,255,255,0.55)', fontFamily:'JetBrains Mono, monospace' }}>{v}</span>
              ))}
              {item.values.length>5 && <span style={{ fontSize:10, color:'rgba(255,255,255,0.3)' }}>+{item.values.length-5} more</span>}
              {item.values.length===0 && <span style={{ fontSize:11, color:'rgba(255,255,255,0.25)' }}>No data</span>}
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export default function UC3EndUserSecurity() {
  const { data:users } = useUsers();
  const [selectedId, setSelectedId] = useState('');
  const selectedUser = useMemo(()=>users?.find(u=>u.id===selectedId), [users,selectedId]);
  const { logs, loading } = useUserDetail(selectedId);

  return (
    <div className="animate-fadeIn">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700, marginBottom:4 }}>UC3 — End-User Security</h1>
          <p style={{ fontSize:13, color:'rgba(255,255,255,0.4)' }}>Risk-based authentication, adaptive MFA, and behavioral signals</p>
        </div>
        <select value={selectedId} onChange={e=>setSelectedId(e.target.value)} style={{ padding:'9px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,0.12)', background:'rgba(255,255,255,0.06)', color:'#fff', fontSize:13, cursor:'pointer', outline:'none' }}>
          <option value="">— Select a user —</option>
          {(users||[]).map(u=><option key={u.id} value={u.id}>{u.displayName} ({u.source.type})</option>)}
        </select>
      </div>

      <div style={{ marginBottom:20 }}><AuthFlow /></div>

      {!selectedId ? (
        <div style={{ textAlign:'center', padding:60, color:'rgba(255,255,255,0.3)', fontSize:13, border:'1px dashed rgba(255,255,255,0.08)', borderRadius:14 }}>
          Select a user to see their authentication history, risk events, and device signals.
        </div>
      ) : loading ? (
        <div style={{ textAlign:'center', padding:60, color:'rgba(255,255,255,0.4)', fontSize:13 }}>Loading security data…</div>
      ) : (
        <>
          <RiskSummary logs={logs} />
          <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
            <AuthTimeline logs={logs} />
            <DeviceSignals logs={logs} />
          </div>
        </>
      )}
    </div>
  );
}
