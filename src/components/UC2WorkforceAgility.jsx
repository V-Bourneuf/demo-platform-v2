import React, { useState, useMemo } from 'react';
import { useUsers, useUserDetail } from '../hooks/useOktaData';

const C = { blue:'#0F6CBD', amber:'#F59E0B', green:'#22C55E', orange:'#E65100', purple:'#9C27B0' };

function Card({ children, style }) {
  return <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:14, padding:20, ...style }}>{children}</div>;
}
function Label({ children }) {
  return <div style={{ fontSize:10, fontWeight:700, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.1em', marginBottom:10 }}>{children}</div>;
}

const JML_FLOW = [
  { icon:'📋', label:'HR Event',     sub:'Hire / Transfer / Term', color:C.amber  },
  { icon:'⚡', label:'Workflows',    sub:'Okta Workflows',          color:C.orange },
  { icon:'👥', label:'Group Rules',  sub:'Dept-based assignment',   color:C.blue   },
  { icon:'☁️', label:'Okta UD',     sub:'Profile updated',          color:C.blue   },
  { icon:'🔑', label:'Auto-Prov',    sub:'SCIM to Apps',            color:C.green  },
];

function JMLFlow() {
  return (
    <Card>
      <Label>JOINER / MOVER / LEAVER — AUTOMATION FLOW</Label>
      <div style={{ display:'flex', alignItems:'center', overflowX:'auto', paddingBottom:4 }}>
        {JML_FLOW.map((node,i)=>(
          <React.Fragment key={i}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0, minWidth:90 }}>
              <div style={{ width:50, height:50, borderRadius:'50%', background:`${node.color}18`, border:`2px solid ${node.color}55`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:20 }}>{node.icon}</div>
              <div style={{ fontSize:11, fontWeight:600, color:'#fff', textAlign:'center', lineHeight:1.3 }}>{node.label}</div>
              <div style={{ fontSize:9, color:'rgba(255,255,255,0.35)', textAlign:'center', fontFamily:'JetBrains Mono, monospace' }}>{node.sub}</div>
            </div>
            {i<JML_FLOW.length-1 && (
              <div style={{ flex:1, minWidth:16, display:'flex', alignItems:'center', paddingBottom:28 }}>
                <div style={{ height:2, flex:1, background:`linear-gradient(90deg, ${JML_FLOW[i].color}88, ${JML_FLOW[i+1].color}88)` }} />
                <div style={{ width:0, height:0, borderTop:'5px solid transparent', borderBottom:'5px solid transparent', borderLeft:`7px solid ${JML_FLOW[i+1].color}88`, marginLeft:-1 }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
}

function appLogo(label) {
  const l = label.toLowerCase();
  if (l.includes('aws')  || l.includes('amazon'))    return '☁️';
  if (l.includes('sales'))                            return '⛅';
  if (l.includes('slack'))                            return '💬';
  if (l.includes('github'))                           return '🐙';
  if (l.includes('google') || l.includes('workspace'))return '📊';
  if (l.includes('micro') || l.includes('365'))       return '🪟';
  if (l.includes('zoom'))                             return '🎥';
  if (l.includes('jira')  || l.includes('atlassian')) return '🔵';
  if (l.includes('github'))                           return '🐙';
  return '🔑';
}

function AppAccess({ appLinks, snapshot, setSnapshot }) {
  const snapshotApps = useMemo(()=>new Set(snapshot), [snapshot]);
  const hasSnapshot  = snapshot.length > 0;

  return (
    <Card>
      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
        <Label>APP ACCESS ({appLinks.length})</Label>
        <button onClick={()=>setSnapshot(hasSnapshot?[]:appLinks.map(a=>a.appInstanceId||a.appName))} style={{ padding:'4px 12px', borderRadius:7, border:`1px solid ${hasSnapshot?'rgba(239,68,68,0.3)':'rgba(34,197,94,0.3)'}`, background:hasSnapshot?'rgba(239,68,68,0.08)':'rgba(34,197,94,0.08)', color:hasSnapshot?'#EF4444':C.green, fontSize:11, fontWeight:600, cursor:'pointer' }}>
          {hasSnapshot ? '✗ Clear Snapshot' : '📸 Snapshot'}
        </button>
      </div>
      {appLinks.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No app links found</div> : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(180px,1fr))', gap:8 }}>
          {appLinks.map(a=>{
            const id    = a.appInstanceId||a.appName;
            const added = hasSnapshot && !snapshotApps.has(id);
            const removed = hasSnapshot && snapshotApps.has(id) && false; // placeholder
            return (
              <div key={id} style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px', borderRadius:9, background:added?'rgba(34,197,94,0.06)':'rgba(255,255,255,0.02)', border:`1px solid ${added?'rgba(34,197,94,0.2)':'rgba(255,255,255,0.05)'}` }}>
                <span style={{ fontSize:18 }}>{appLogo(a.label)}</span>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:12, fontWeight:500, color:'#fff', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{a.label}</div>
                  <div style={{ fontSize:9, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace' }}>{a.appName}</div>
                </div>
                {added && <span style={{ fontSize:10, color:C.green, fontWeight:700 }}>NEW</span>}
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}

function ProvisioningLog({ logs }) {
  const provEvents = logs.filter(l=>l.category?.phase==='LCM').slice(0,10);
  return (
    <Card>
      <Label>PROVISIONING EVENTS (LAST 7 DAYS)</Label>
      {provEvents.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No provisioning events found</div> : (
        <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
          {provEvents.map(e=>(
            <div key={e.uuid} style={{ display:'flex', alignItems:'center', gap:10, padding:'7px 10px', borderRadius:8, background:'rgba(255,255,255,0.02)', borderLeft:`2px solid ${C.orange}66` }}>
              <div style={{ width:6, height:6, borderRadius:'50%', background:C.orange, flexShrink:0 }} />
              <div style={{ flex:1 }}>
                <div style={{ fontSize:11, color:'rgba(255,255,255,0.7)' }}>{e.displayMessage}</div>
                <div style={{ fontSize:9, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace', marginTop:1 }}>{e.eventType} · {new Date(e.published).toLocaleString()}</div>
              </div>
              <span style={{ padding:'2px 7px', borderRadius:5, fontSize:9, fontWeight:700, background:e.outcome?.result==='SUCCESS'?'rgba(34,197,94,0.15)':'rgba(239,68,68,0.15)', color:e.outcome?.result==='SUCCESS'?C.green:'#EF4444', fontFamily:'JetBrains Mono, monospace' }}>{e.outcome?.result||'—'}</span>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}

export default function UC2WorkforceAgility() {
  const { data:users } = useUsers();
  const [selectedId, setSelectedId] = useState('');
  const [snapshot,  setSnapshot]  = useState([]);
  const selectedUser = useMemo(()=>users?.find(u=>u.id===selectedId), [users,selectedId]);
  const { appLinks, groups, logs, loading } = useUserDetail(selectedId);

  return (
    <div className="animate-fadeIn">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700, marginBottom:4 }}>UC2 — Workforce Agility</h1>
          <p style={{ fontSize:13, color:'rgba(255,255,255,0.4)' }}>Joiner/Mover/Leaver automation — zero-touch provisioning via group rules &amp; SCIM</p>
        </div>
        <select value={selectedId} onChange={e=>{ setSelectedId(e.target.value); setSnapshot([]); }} style={{ padding:'9px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,0.12)', background:'rgba(255,255,255,0.06)', color:'#fff', fontSize:13, cursor:'pointer', outline:'none' }}>
          <option value="">— Select a user —</option>
          {(users||[]).map(u=><option key={u.id} value={u.id}>{u.displayName} ({u.source.type})</option>)}
        </select>
      </div>

      <div style={{ marginBottom:20 }}><JMLFlow /></div>

      {!selectedId ? (
        <div style={{ textAlign:'center', padding:60, color:'rgba(255,255,255,0.3)', fontSize:13, border:'1px dashed rgba(255,255,255,0.08)', borderRadius:14 }}>
          Select a user to see their app access, group memberships, and provisioning history.
        </div>
      ) : loading ? (
        <div style={{ textAlign:'center', padding:60, color:'rgba(255,255,255,0.4)', fontSize:13 }}>Loading…</div>
      ) : (
        <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
            <AppAccess appLinks={appLinks} snapshot={snapshot} setSnapshot={setSnapshot} />
            <Card>
              <Label>GROUP MEMBERSHIPS ({groups.length})</Label>
              {groups.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No groups</div> : (
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  {groups.slice(0,15).map(g=>(
                    <div key={g.id} style={{ display:'flex', alignItems:'center', gap:8, padding:'6px 10px', borderRadius:8, background:'rgba(255,255,255,0.02)' }}>
                      <span style={{ fontSize:14 }}>{g.type==='APP_GROUP'?'📦':'👥'}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ fontSize:12, fontWeight:500 }}>{g.name}</div>
                        {g.description && <div style={{ fontSize:10, color:'rgba(255,255,255,0.35)' }}>{g.description}</div>}
                      </div>
                      <span style={{ padding:'2px 7px', borderRadius:5, fontSize:9, fontWeight:700, background:g.type==='APP_GROUP'?'rgba(34,197,94,0.1)':'rgba(15,108,189,0.1)', color:g.type==='APP_GROUP'?C.green:C.blue, fontFamily:'JetBrains Mono, monospace' }}>{g.type}</span>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          </div>
          <ProvisioningLog logs={logs} />
        </div>
      )}
    </div>
  );
}
