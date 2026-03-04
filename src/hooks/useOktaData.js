import { useState, useEffect, useCallback, useRef } from 'react';
import { useCredentials } from '../context/CredentialsContext';
import {
  configureOkta,
  fetchUsers, fetchApplications, fetchMFAPolicies, fetchAuthenticators,
  fetchSystemLogs, fetchGroups, checkConnection,
  fetchUserAppLinks, fetchUserGroups, fetchUserLogs,
} from '../services/oktaApi';

// Inject credentials into the API layer whenever they change
export function useSyncCredentials() {
  const { creds } = useCredentials();
  useEffect(() => { configureOkta(creds.orgUrl, creds.apiToken); }, [creds.orgUrl, creds.apiToken]);
}

// ── Generic data hook ─────────────────────────────────────────────────────────

function useOktaData(fetchFn, deps = []) {
  const [data,    setData]    = useState(null);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try   { setData(await fetchFn()); }
    catch (err) { setError(err.message); }
    finally     { setLoading(false); }
  }, deps); // eslint-disable-line

  useEffect(() => { refresh(); }, [refresh]);
  return { data, loading, error, refresh };
}

// ── Connection ────────────────────────────────────────────────────────────────

export function useOktaConnection() {
  const { creds } = useCredentials();
  const [conn, setConn] = useState({ connected: false, loading: true });

  useEffect(() => {
    if (!creds.orgUrl || !creds.apiToken) {
      setConn({ connected: false, loading: false, error: 'No credentials configured' });
      return;
    }
    configureOkta(creds.orgUrl, creds.apiToken);
    checkConnection()
      .then(r  => setConn({ ...r, loading: false }))
      .catch(() => setConn({ connected: false, loading: false, error: 'Network error' }));
  }, [creds.orgUrl, creds.apiToken]);

  return conn;
}

// ── Entity hooks ──────────────────────────────────────────────────────────────

export function useUsers()          { return useOktaData(fetchUsers); }
export function useApplications()   { return useOktaData(fetchApplications); }
export function useMFAPolicies()    { return useOktaData(fetchMFAPolicies); }
export function useAuthenticators() { return useOktaData(fetchAuthenticators); }
export function useGroups()         { return useOktaData(fetchGroups); }

// ── System logs with polling ──────────────────────────────────────────────────

export function useSystemLogs(options = {}) {
  const { autoRefresh = false, intervalMs = 10000, ...logOptions } = options;
  const [logs,    setLogs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [error,   setError]   = useState(null);
  const intervalRef = useRef(null);
  const seenIds     = useRef(new Set());

  const fetchLogs = useCallback(async () => {
    try {
      const result  = await fetchSystemLogs(logOptions);
      const newLogs = result.filter(l => { if (seenIds.current.has(l.uuid)) return false; seenIds.current.add(l.uuid); return true; });
      if (newLogs.length) setLogs(prev => [...newLogs, ...prev].slice(0, 500));
      setError(null);
    } catch (err) { setError(err.message); }
    finally       { setLoading(false); }
  }, [JSON.stringify(logOptions)]); // eslint-disable-line

  useEffect(() => {
    fetchLogs();
    if (autoRefresh) intervalRef.current = setInterval(fetchLogs, intervalMs);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [fetchLogs, autoRefresh, intervalMs]);

  const clearLogs = useCallback(() => { setLogs([]); seenIds.current.clear(); }, []);
  return { logs, loading, error, refresh: fetchLogs, clearLogs };
}

// ── Per-user detail (UC views) ────────────────────────────────────────────────

export function useUserDetail(userId) {
  const [appLinks, setAppLinks] = useState([]);
  const [groups,   setGroups]   = useState([]);
  const [logs,     setLogs]     = useState([]);
  const [loading,  setLoading]  = useState(false);
  const [error,    setError]    = useState(null);

  const refresh = useCallback(async () => {
    if (!userId) return;
    setLoading(true); setError(null);
    try {
      const [al, g, l] = await Promise.all([
        fetchUserAppLinks(userId),
        fetchUserGroups(userId),
        fetchUserLogs(userId),
      ]);
      setAppLinks(Array.isArray(al) ? al : []);
      setGroups(Array.isArray(g)   ? g  : []);
      setLogs(Array.isArray(l)     ? l  : []);
    } catch (err) { setError(err.message); }
    finally       { setLoading(false); }
  }, [userId]);

  useEffect(() => { refresh(); }, [refresh]);
  return { appLinks, groups, logs, loading, error, refresh };
}
