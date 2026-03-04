import React, { useState, useMemo } from 'react';
import { useUsers, useUserDetail } from '../hooks/useOktaData';

const C = { blue:'#0F6CBD', amber:'#F59E0B', green:'#22C55E', purple:'#9C27B0', orange:'#E65100' };

function Card({ children, style }) {
  return <div style={{ background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:14, padding:20, ...style }}>{children}</div>;
}
function Label({ children }) {
  return <div style={{ fontSize:10, fontWeight:700, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace', letterSpacing:'0.1em', marginBottom:8 }}>{children}</div>;
}
function Badge({ text, color }) {
  return <span style={{ padding:'2px 8px', borderRadius:5, fontSize:10, fontWeight:700, background:`${color}22`, color, fontFamily:'JetBrains Mono, monospace' }}>{text}</span>;
}

const FLOW = [
  { icon:'🏢', label:'HR System',  sub:'Workday / BambooHR', color:C.amber  },
  { icon:'📂', label:'Active Dir', sub:'On-prem AD / LDAP',  color:C.blue   },
  { icon:'☁️', label:'Okta UD',   sub:'Universal Directory',color:C.blue   },
  { icon:'⚡', label:'Auto-prov',  sub:'Lifecycle Mgmt',     color:C.green  },
  { icon:'🔑', label:'Apps',       sub:'SAML / OIDC / SCIM', color:C.purple },
];

function FlowDiagram() {
  return (
    <Card>
      <Label>IDENTITY FLOW — SOURCE TO APPLICATION</Label>
      <div style={{ display:'flex', alignItems:'center', gap:0, overflowX:'auto', paddingBottom:4 }}>
        {FLOW.map((node, i) => (
          <React.Fragment key={i}>
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:6, flexShrink:0, minWidth:80 }}>
              <div style={{ width:52, height:52, borderRadius:'50%', background:`${node.color}18`, border:`2px solid ${node.color}55`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>{node.icon}</div>
              <div style={{ fontSize:11, fontWeight:600, color:'#fff', textAlign:'center', lineHeight:1.3 }}>{node.label}</div>
              <div style={{ fontSize:9, color:'rgba(255,255,255,0.35)', textAlign:'center', fontFamily:'JetBrains Mono, monospace' }}>{node.sub}</div>
            </div>
            {i < FLOW.length-1 && (
              <div style={{ flex:1, minWidth:20, display:'flex', alignItems:'center', justifyContent:'center', paddingBottom:28 }}>
                <div style={{ height:2, flex:1, background:`linear-gradient(90deg, ${FLOW[i].color}88, ${FLOW[i+1].color}88)` }} />
                <div style={{ width:0, height:0, borderTop:'5px solid transparent', borderBottom:'5px solid transparent', borderLeft:`7px solid ${FLOW[i+1].color}88`, marginLeft:-1 }} />
              </div>
            )}
          </React.Fragment>
        ))}
      </div>
    </Card>
  );
}

function UserProfile({ user, appLinks, groups, logs, loading }) {
  if (loading) return <Card><div style={{ textAlign:'center', padding:40, color:'rgba(255,255,255,0.4)', fontSize:13 }}>Loading user data…</div></Card>;

  const ATTR_SOURCES = [
    { attr:'firstName',       label:'First Name',  value:user.profile?.firstName,      source:'AD',   color:C.blue  },
    { attr:'lastName',        label:'Last Name',   value:user.profile?.lastName,       source:'AD',   color:C.blue  },
    { attr:'email',           label:'Email',       value:user.profile?.email,          source:'AD',   color:C.blue  },
    { attr:'department',      label:'Department',  value:user.profile?.department,     source:'HRIS', color:C.amber },
    { attr:'title',           label:'Job Title',   value:user.profile?.title,          source:'HRIS', color:C.amber },
    { attr:'employeeNumber',  label:'Employee #',  value:user.profile?.employeeNumber, source:'HRIS', color:C.amber },
    { attr:'mobilePhone',     label:'Mobile',      value:user.profile?.mobilePhone,    source:'Okta', color:C.green },
    { attr:'login',           label:'Login',       value:user.profile?.login,          source:'Okta', color:C.green },
  ].filter(a => a.value);

  const lcmEvents = logs.filter(l=>l.category?.phase==='UD'||l.category?.phase==='LCM').slice(0,8);

  return (
    <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
      {/* Attribute map */}
      <Card>
        <Label>PROFILE ATTRIBUTES — SOURCE MAPPING</Label>
        <div style={{ display:'flex', flexDirection:'column', gap:7 }}>
          {ATTR_SOURCES.map(a=>(
            <div key={a.attr} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'6px 10px', borderRadius:8, background:'rgba(255,255,255,0.02)' }}>
              <div>
                <div style={{ fontSize:10, color:'rgba(255,255,255,0.3)', fontFamily:'JetBrains Mono, monospace', marginBottom:1 }}>{a.label.toUpperCase()}</div>
                <div style={{ fontSize:12, color:'rgba(255,255,255,0.75)' }}>{a.value}</div>
              </div>
              <Badge text={a.source} color={a.color} />
            </div>
          ))}
        </div>
      </Card>

      {/* Groups & lifecycle */}
      <div style={{ display:'flex', flexDirection:'column', gap:16 }}>
        <Card>
          <Label>GROUP MEMBERSHIPS</Label>
          {groups.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No groups</div> : (
            <div style={{ display:'flex', flexWrap:'wrap', gap:6 }}>
              {groups.slice(0,12).map(g=>(
                <span key={g.id} style={{ padding:'4px 10px', borderRadius:6, fontSize:11, background:g.type==='APP_GROUP'?'rgba(34,197,94,0.1)':'rgba(15,108,189,0.1)', color:g.type==='APP_GROUP'?C.green:C.blue, border:`1px solid ${g.type==='APP_GROUP'?'rgba(34,197,94,0.2)':'rgba(15,108,189,0.2)'}` }}>
                  {g.name}
                </span>
              ))}
            </div>
          )}
        </Card>
        <Card style={{ flex:1 }}>
          <Label>LIFECYCLE EVENTS (LAST 7 DAYS)</Label>
          {lcmEvents.length===0 ? <div style={{ fontSize:12, color:'rgba(255,255,255,0.3)' }}>No lifecycle events found</div> : (
            <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
              {lcmEvents.map(e=>(
                <div key={e.uuid} style={{ display:'flex', alignItems:'center', gap:8, padding:'5px 8px', borderRadius:6, background:'rgba(255,255,255,0.02)' }}>
                  <div style={{ width:6, height:6, borderRadius:'50%', background:e.category.color, flexShrink:0 }} />
                  <div style={{ flex:1 }}>
                    <div style={{ fontSize:11, color:'rgba(255,255,255,0.65)' }}>{e.displayMessage}</div>
                    <div style={{ fontSize:9, color:'rgba(255,255,255,0.28)', fontFamily:'JetBrains Mono, monospace' }}>{new Date(e.published).toLocaleString()}</div>
                  </div>
                  <Badge text={e.outcome?.result||'—'} color={e.outcome?.result==='SUCCESS'?C.green:'#EF4444'} />
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function UC1CentralizedIdentity() {
  const { data:users, loading:ul } = useUsers();
  const [selectedId, setSelectedId] = useState('');
  const selectedUser = useMemo(()=>users?.find(u=>u.id===selectedId), [users,selectedId]);
  const { appLinks, groups, logs, loading:dl } = useUserDetail(selectedId);

  return (
    <div className="animate-fadeIn">
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:24 }}>
        <div>
          <h1 style={{ fontSize:24, fontWeight:700, marginBottom:4 }}>UC1 — Centralized Identity</h1>
          <p style={{ fontSize:13, color:'rgba(255,255,255,0.4)' }}>Universal Directory as single source of truth across all identity providers</p>
        </div>
        <select value={selectedId} onChange={e=>setSelectedId(e.target.value)} style={{ padding:'9px 14px', borderRadius:10, border:'1px solid rgba(255,255,255,0.12)', background:'rgba(255,255,255,0.06)', color:'#fff', fontSize:13, cursor:'pointer', outline:'none' }}>
          <option value="">— Select a user —</option>
          {(users||[]).map(u=><option key={u.id} value={u.id}>{u.displayName} ({u.source.type})</option>)}
        </select>
      </div>

      <div style={{ marginBottom:20 }}><FlowDiagram /></div>

      {!selectedId && (
        <div style={{ textAlign:'center', padding:60, color:'rgba(255,255,255,0.3)', fontSize:13, border:'1px dashed rgba(255,255,255,0.08)', borderRadius:14 }}>
          Select a user above to explore their identity profile, attribute sources, and lifecycle events.
        </div>
      )}
      {selectedUser && (
        <UserProfile user={selectedUser} appLinks={appLinks} groups={groups} logs={logs} loading={dl} />
      )}
    </div>
  );
}
