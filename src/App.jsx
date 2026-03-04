import React, { useState, useEffect } from 'react';
import { useCredentials } from './context/CredentialsContext';
import { configureOkta } from './services/oktaApi';
import SettingsModal        from './components/SettingsModal';
import Sidebar              from './components/Sidebar';
import ConnectionBanner     from './components/ConnectionBanner';
import OverviewDashboard    from './components/OverviewDashboard';
import UsersView            from './components/UsersView';
import ApplicationsView     from './components/ApplicationsView';
import PoliciesView         from './components/PoliciesView';
import SystemLogsView       from './components/SystemLogsView';
import DemoFlowView         from './components/DemoFlowView';
import UC1CentralizedIdentity from './components/UC1CentralizedIdentity';
import UC2WorkforceAgility    from './components/UC2WorkforceAgility';
import UC3EndUserSecurity     from './components/UC3EndUserSecurity';

const VIEWS = {
  overview:  { label: 'Overview',             icon: '◆'  },
  users:     { label: 'Users',                icon: '👤'  },
  apps:      { label: 'Applications',         icon: '🔑'  },
  policies:  { label: 'MFA Policies',         icon: '🛡️'  },
  logs:      { label: 'System Logs',          icon: '📋'  },
  demo:      { label: 'Demo Flow',            icon: '▶'  },
  _divider:  null,
  uc1:       { label: 'Centralized Identity', icon: '🏢'  },
  uc2:       { label: 'Workforce Agility',    icon: '⚡'  },
  uc3:       { label: 'End-User Security',    icon: '🔐'  },
};

export default function App() {
  const { creds } = useCredentials();
  const [view, setView] = useState('overview');

  // Keep API module in sync with context credentials
  useEffect(() => {
    configureOkta(creds.orgUrl, creds.apiToken);
  }, [creds.orgUrl, creds.apiToken]);

  const renderView = () => {
    switch (view) {
      case 'overview': return <OverviewDashboard onNavigate={setView} />;
      case 'users':    return <UsersView />;
      case 'apps':     return <ApplicationsView />;
      case 'policies': return <PoliciesView />;
      case 'logs':     return <SystemLogsView />;
      case 'demo':     return <DemoFlowView />;
      case 'uc1':      return <UC1CentralizedIdentity />;
      case 'uc2':      return <UC2WorkforceAgility />;
      case 'uc3':      return <UC3EndUserSecurity />;
      default:         return <OverviewDashboard onNavigate={setView} />;
    }
  };

  return (
    <>
      <SettingsModal />
      <div style={{ display: 'flex', minHeight: '100vh', background: '#12121F' }}>
        <Sidebar views={VIEWS} activeView={view} onViewChange={setView} />
        <main style={{ flex: 1, overflow: 'auto', padding: '24px 32px' }}>
          <ConnectionBanner />
          {renderView()}
        </main>
      </div>
    </>
  );
}
