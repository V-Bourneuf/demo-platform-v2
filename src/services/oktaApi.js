/**
 * Okta API Service
 * Credentials are injected at runtime via configureOkta() — no .env required.
 */

let _orgUrl   = '';
let _apiToken = '';

export function configureOkta(orgUrl, apiToken) {
  _orgUrl   = orgUrl;
  _apiToken = apiToken;
}

async function oktaFetch(endpoint, options = {}) {
  const url = '/api/okta' + endpoint;
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept:           'application/json',
      'Content-Type':   'application/json',
      'x-okta-org':     _orgUrl,
      'x-okta-token':   _apiToken,
      ...(options.headers || {}),
    },
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(`Okta ${res.status}: ${err.errorSummary || err.message || res.statusText}`);
  }

  const data      = await res.json();
  const linkHeader = res.headers.get('Link');
  const nextLink  = linkHeader?.match(/<([^>]+)>;\s*rel="next"/)?.[1] || null;
  return { data, nextLink };
}

// ── Users ────────────────────────────────────────────────────────────────────

export async function fetchUsers(limit = 200) {
  const { data } = await oktaFetch(`/users?limit=${limit}`);
  return data.map(u => ({
    id: u.id,
    email: u.profile.email,
    firstName: u.profile.firstName,
    lastName: u.profile.lastName,
    displayName: `${u.profile.firstName} ${u.profile.lastName}`,
    status: u.status,
    created: u.created,
    lastLogin: u.lastLogin,
    lastUpdated: u.lastUpdated,
    source: detectSource(u),
    credentials: u.credentials,
    profile: u.profile,
  }));
}

function detectSource(user) {
  const t = user.credentials?.provider?.type;
  const p = user.profile || {};
  if (t === 'ACTIVE_DIRECTORY') return { type:'AD',         label:'Active Directory',   color:'#0F6CBD', icon:'🏢', detail: user.credentials.provider.name || 'AD' };
  if (t === 'LDAP')             return { type:'LDAP',       label:'LDAP Directory',      color:'#6366F1', icon:'📂', detail: 'LDAP' };
  if (t === 'SOCIAL' || t === 'FEDERATION') return { type:'FEDERATION', label:'Federated IdP', color:'#EC4899', icon:'🌐', detail: user.credentials.provider.name || 'IdP' };
  if (t === 'IMPORT') {
    if (p.employeeNumber || p.department) return { type:'HR',  label:'HR System', color:'#F59E0B', icon:'👥', detail:'Workday / BambooHR' };
    return { type:'CSV', label:'CSV Import', color:'#8B5CF6', icon:'📄', detail:'Bulk Import' };
  }
  return { type:'OKTA', label:'Okta (Cloud)', color:'#0F6CBD', icon:'☁️', detail:'Created in Okta' };
}

// ── Applications ─────────────────────────────────────────────────────────────

export async function fetchApplications(limit = 200) {
  const { data } = await oktaFetch(`/apps?limit=${limit}`);
  return data.map(app => ({
    id: app.id,
    name: app.name,
    label: app.label,
    status: app.status,
    created: app.created,
    lastUpdated: app.lastUpdated,
    signOnMode: app.signOnMode,
    integration: detectIntegration(app),
    logo: app._links?.logo?.[0]?.href || null,
    features: app.features || [],
    hasProvisioning: (app.features||[]).some(f => f==='PUSH_NEW_USERS'||f==='PUSH_PROFILE_UPDATES'),
  }));
}

function detectIntegration(app) {
  const m = app.signOnMode || '';
  if (m === 'SAML_2_0')        return { type:'SAML',     label:'SAML 2.0',          color:'#2E7D32', icon:'🔐', protocol:'SAML 2.0' };
  if (m === 'OPENID_CONNECT' || m.includes('OAUTH')) return { type:'OIDC', label:'OIDC / OAuth 2.0', color:'#1976D2', icon:'🔑', protocol:'OpenID Connect' };
  if (m.includes('SWA') || m === 'BROWSER_PLUGIN')  return { type:'SWA',      label:'SWA (Password Vault)', color:'#E65100', icon:'🔒', protocol:'SWA' };
  if (m === 'WS_FEDERATION')   return { type:'WS-FED',   label:'WS-Federation',      color:'#7B1FA2', icon:'🏛️', protocol:'WS-Federation' };
  if (m === 'BOOKMARK')        return { type:'BOOKMARK', label:'Bookmark',            color:'#78909C', icon:'🔗', protocol:'None' };
  if (m === 'AUTO_LOGIN')      return { type:'AUTO',     label:'Auto Login',          color:'#00897B', icon:'⚡', protocol:'Form' };
  return { type:'OTHER', label:m||'Unknown', color:'#9E9E9E', icon:'❓', protocol:m };
}

// ── Policies ─────────────────────────────────────────────────────────────────

export async function fetchMFAPolicies() {
  const [{ data: sso }, { data: mfa }] = await Promise.all([
    oktaFetch('/policies?type=OKTA_SIGN_ON'),
    oktaFetch('/policies?type=MFA_ENROLL'),
  ]);
  let access = [];
  try { const { data } = await oktaFetch('/policies?type=ACCESS_POLICY'); access = data; } catch {}

  const enrich = async p => {
    try {
      const { data: rules } = await oktaFetch(`/policies/${p.id}/rules`);
      return { ...p, rules: rules.map(r => ({ id:r.id, name:r.name, status:r.status, priority:r.priority, conditions:r.conditions, actions:r.actions })) };
    } catch { return { ...p, rules: [] }; }
  };

  return Promise.all([...sso, ...mfa, ...access].map(enrich));
}

export async function fetchAuthenticators() {
  try {
    const { data } = await oktaFetch('/authenticators');
    return data.map(a => ({ id:a.id, key:a.key, name:a.name, type:a.type, status:a.status }));
  } catch {
    const { data } = await oktaFetch('/org/factors');
    return data;
  }
}

// ── System Logs ───────────────────────────────────────────────────────────────

export async function fetchSystemLogs(options = {}) {
  const {
    since  = new Date(Date.now() - 3600000).toISOString(),
    until  = new Date().toISOString(),
    filter = '',
    q      = '',
    limit  = 100,
  } = options;

  let ep = `/logs?since=${since}&until=${until}&limit=${limit}&sortOrder=DESCENDING`;
  if (filter) ep += `&filter=${encodeURIComponent(filter)}`;
  if (q)      ep += `&q=${encodeURIComponent(q)}`;

  const { data } = await oktaFetch(ep);
  return data.map(log => ({
    uuid:                  log.uuid,
    published:             log.published,
    eventType:             log.eventType,
    displayMessage:        log.displayMessage,
    severity:              log.severity,
    outcome:               log.outcome,
    actor:                 log.actor ? { id:log.actor.id, displayName:log.actor.displayName, alternateId:log.actor.alternateId } : null,
    target:                (log.target||[]).map(t=>({ id:t.id, displayName:t.displayName, alternateId:t.alternateId })),
    client:                log.client ? { ipAddress:log.client.ipAddress, userAgent:log.client.userAgent, geographicalContext:log.client.geographicalContext } : null,
    authenticationContext: log.authenticationContext,
    debugContext:          log.debugContext,
    category:              categorize(log.eventType),
  }));
}

function categorize(et) {
  if (!et) return { label:'Other', color:'#9E9E9E', phase:'unknown' };
  if (et.startsWith('user.lifecycle') || et.startsWith('directory.') || et.includes('user.import')) return { label:'Lifecycle', color:'#0F6CBD', phase:'UD' };
  if (et.startsWith('user.authentication.sso') || et.startsWith('app.auth') || et.startsWith('user.session')) return { label:'SSO', color:'#2E7D32', phase:'SSO' };
  if (et.startsWith('application.') || et.startsWith('group.user_membership')) return { label:'Provisioning', color:'#E65100', phase:'LCM' };
  if (et.startsWith('user.mfa') || et.startsWith('user.authentication.auth_via_mfa') || et.startsWith('policy.') || et.startsWith('security.threat')) return { label:'AMFA', color:'#9C27B0', phase:'AMFA' };
  if (et.startsWith('user.authentication')) return { label:'Auth', color:'#2E7D32', phase:'SSO' };
  return { label:'System', color:'#78909C', phase:'unknown' };
}

// ── Groups ────────────────────────────────────────────────────────────────────

export async function fetchGroups(limit = 200) {
  const { data } = await oktaFetch(`/groups?limit=${limit}`);
  return data.map(g => ({
    id: g.id,
    name: g.profile.name,
    description: g.profile.description,
    type: g.type,
    created: g.created,
  }));
}

// ── Per-user detail (for UC views) ───────────────────────────────────────────

export async function fetchUserAppLinks(userId) {
  const { data } = await oktaFetch(`/users/${userId}/appLinks`);
  return (Array.isArray(data) ? data : []).map(al => ({
    appName: al.appName,
    label: al.label,
    logoUrl: al.logoUrl || null,
    appInstanceId: al.appInstanceId || al.id || al.appName,
  }));
}

export async function fetchUserGroups(userId) {
  const { data } = await oktaFetch(`/users/${userId}/groups`);
  return (Array.isArray(data) ? data : []).map(g => ({
    id: g.id,
    type: g.type,
    name: g.profile?.name || '—',
    description: g.profile?.description || '',
  }));
}

export async function fetchUserLogs(userId) {
  return fetchSystemLogs({
    filter: `actor.id eq "${userId}"`,
    since: new Date(Date.now() - 7 * 86400000).toISOString(),
    limit: 200,
  });
}

// ── Org / Connection ──────────────────────────────────────────────────────────

export async function checkConnection() {
  try {
    const { data } = await oktaFetch('/org');
    return { connected: true, orgName: data.name, subdomain: data.subdomain };
  } catch (err) {
    return { connected: false, error: err.message };
  }
}
