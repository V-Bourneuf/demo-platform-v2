import React, { useState } from 'react';
import { useCredentials } from '../context/CredentialsContext';
import { configureOkta, checkConnection } from '../services/oktaApi';

export default function SettingsModal() {
  const { creds, save, clear, showSettings, setShowSettings } = useCredentials();

  const [orgUrl,   setOrgUrl]   = useState(creds.orgUrl   || '');
  const [apiToken, setApiToken] = useState(creds.apiToken || '');
  const [showToken, setShowToken] = useState(false);
  const [status,   setStatus]   = useState(null); // null | 'testing' | 'ok' | 'error'
  const [orgName,  setOrgName]  = useState('');
  const [errMsg,   setErrMsg]   = useState('');

  if (!showSettings) return null;

  const handleTest = async () => {
    if (!orgUrl.trim() || !apiToken.trim()) {
      setStatus('error'); setErrMsg('Both fields are required.'); return;
    }
    setStatus('testing');
    configureOkta(orgUrl.trim().replace(/\/$/, ''), apiToken.trim());
    const result = await checkConnection();
    if (result.connected) {
      setStatus('ok'); setOrgName(result.orgName);
    } else {
      setStatus('error'); setErrMsg(result.error || 'Connection failed. Check your URL and token.');
    }
  };

  const handleSave = () => {
    save(orgUrl, apiToken);
    setShowSettings(false);
  };

  const isNew = !creds.orgUrl;

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 1000,
      background: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div className="modal-in" style={{
        width: '100%', maxWidth: 480,
        background: '#1A1A2E',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: 20,
        padding: 36,
        boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
      }}>
        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 28 }}>
          <div style={{
            width: 44, height: 44, borderRadius: 12,
            background: 'linear-gradient(135deg, #0052FF, #00D4FF)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 20, fontWeight: 800, fontFamily: 'JetBrains Mono, monospace', flexShrink: 0,
          }}>O</div>
          <div>
            <div style={{ fontSize: 18, fontWeight: 700 }}>
              {isNew ? 'Connect to Okta' : 'Update Credentials'}
            </div>
            <div style={{ fontSize: 12, color: 'rgba(255,255,255,0.4)', marginTop: 2 }}>
              {isNew ? 'Enter your tenant URL and API token to get started' : 'Update your Okta connection settings'}
            </div>
          </div>
        </div>

        {/* Org URL */}
        <div style={{ marginBottom: 16 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>
            OKTA ORG URL
          </label>
          <input
            type="url"
            placeholder="https://your-org.okta.com"
            value={orgUrl}
            onChange={e => { setOrgUrl(e.target.value); setStatus(null); }}
            style={{
              width: '100%', padding: '11px 14px', borderRadius: 10,
              border: '1px solid rgba(255,255,255,0.1)',
              background: 'rgba(255,255,255,0.05)',
              color: '#fff', fontSize: 13, outline: 'none',
              fontFamily: 'JetBrains Mono, monospace',
              transition: 'border-color 0.2s',
            }}
            onFocus={e  => e.target.style.borderColor = 'rgba(15,108,189,0.6)'}
            onBlur={e   => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
          />
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 5, fontFamily: 'JetBrains Mono, monospace' }}>
            e.g. https://your-org.okta.com or https://your-org.oktapreview.com
          </div>
        </div>

        {/* API Token */}
        <div style={{ marginBottom: 24 }}>
          <label style={{ fontSize: 11, fontWeight: 700, color: 'rgba(255,255,255,0.4)', fontFamily: 'JetBrains Mono, monospace', letterSpacing: '0.08em', display: 'block', marginBottom: 6 }}>
            API TOKEN
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showToken ? 'text' : 'password'}
              placeholder="00abc123..."
              value={apiToken}
              onChange={e => { setApiToken(e.target.value); setStatus(null); }}
              style={{
                width: '100%', padding: '11px 44px 11px 14px', borderRadius: 10,
                border: '1px solid rgba(255,255,255,0.1)',
                background: 'rgba(255,255,255,0.05)',
                color: '#fff', fontSize: 13, outline: 'none',
                fontFamily: 'JetBrains Mono, monospace',
              }}
              onFocus={e => e.target.style.borderColor = 'rgba(15,108,189,0.6)'}
              onBlur={e  => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
            />
            <button
              onClick={() => setShowToken(s => !s)}
              style={{
                position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer',
                color: 'rgba(255,255,255,0.3)', fontSize: 14, padding: 4,
              }}
            >
              {showToken ? '🙈' : '👁'}
            </button>
          </div>
          <div style={{ fontSize: 11, color: 'rgba(255,255,255,0.25)', marginTop: 5 }}>
            Admin Console → Security → API → Tokens → Create Token
          </div>
        </div>

        {/* Status strip */}
        {status === 'testing' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.2)', marginBottom: 16 }}>
            <div style={{ width: 14, height: 14, borderRadius: '50%', border: '2px solid rgba(245,158,11,0.3)', borderTop: '2px solid #F59E0B', animation: 'spin 0.7s linear infinite' }} />
            <span style={{ fontSize: 13, color: '#F59E0B' }}>Testing connection…</span>
          </div>
        )}
        {status === 'ok' && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)', marginBottom: 16 }}>
            <span style={{ fontSize: 16 }}>✅</span>
            <div>
              <div style={{ fontSize: 13, color: '#22C55E', fontWeight: 600 }}>Connected successfully</div>
              <div style={{ fontSize: 11, color: 'rgba(34,197,94,0.7)' }}>{orgName}</div>
            </div>
          </div>
        )}
        {status === 'error' && (
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: '10px 14px', borderRadius: 10, background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.25)', marginBottom: 16 }}>
            <span style={{ fontSize: 16 }}>❌</span>
            <div style={{ fontSize: 13, color: '#EF4444' }}>{errMsg}</div>
          </div>
        )}

        {/* Actions */}
        <div style={{ display: 'flex', gap: 10 }}>
          <button
            onClick={handleTest}
            disabled={status === 'testing'}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 10,
              border: '1px solid rgba(15,108,189,0.4)',
              background: 'rgba(15,108,189,0.1)',
              color: '#0F6CBD', fontSize: 13, fontWeight: 600, cursor: 'pointer',
              opacity: status === 'testing' ? 0.6 : 1,
            }}
          >
            Test Connection
          </button>
          <button
            onClick={handleSave}
            disabled={status === 'testing'}
            style={{
              flex: 1, padding: '11px 0', borderRadius: 10,
              border: 'none',
              background: status === 'ok' ? 'rgba(34,197,94,0.15)' : 'rgba(15,108,189,0.2)',
              color: status === 'ok' ? '#22C55E' : '#fff',
              fontSize: 13, fontWeight: 600, cursor: 'pointer',
              opacity: status === 'testing' ? 0.6 : 1,
            }}
          >
            {status === 'ok' ? '✓ Save & Launch' : 'Save'}
          </button>
        </div>

        {/* If already connected — offer cancel + clear */}
        {!isNew && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
            <button onClick={() => setShowSettings(false)} style={{ background: 'none', border: 'none', color: 'rgba(255,255,255,0.3)', fontSize: 12, cursor: 'pointer' }}>
              Cancel
            </button>
            <button onClick={clear} style={{ background: 'none', border: 'none', color: 'rgba(239,68,68,0.5)', fontSize: 12, cursor: 'pointer' }}>
              Clear credentials
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
