import React, { createContext, useContext, useState } from 'react';

const Ctx = createContext(null);

export function CredentialsProvider({ children }) {
  const [creds, setCredsState] = useState(() => {
    try {
      const s = sessionStorage.getItem('okta_demo_creds');
      return s ? JSON.parse(s) : { orgUrl: '', apiToken: '' };
    } catch { return { orgUrl: '', apiToken: '' }; }
  });

  const [showSettings, setShowSettings] = useState(!creds.orgUrl);

  const save = (orgUrl, apiToken) => {
    const c = { orgUrl: orgUrl.trim().replace(/\/$/, ''), apiToken: apiToken.trim() };
    setCredsState(c);
    try { sessionStorage.setItem('okta_demo_creds', JSON.stringify(c)); } catch {}
  };

  const clear = () => {
    setCredsState({ orgUrl: '', apiToken: '' });
    try { sessionStorage.removeItem('okta_demo_creds'); } catch {}
    setShowSettings(true);
  };

  return (
    <Ctx.Provider value={{ creds, save, clear, showSettings, setShowSettings }}>
      {children}
    </Ctx.Provider>
  );
}

export const useCredentials = () => useContext(Ctx);
