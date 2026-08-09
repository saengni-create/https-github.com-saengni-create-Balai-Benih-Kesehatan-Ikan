/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { DashboardView } from './components/DashboardView';
import { PenyediaanBenihView } from './components/PenyediaanBenihView';
import { KesehatanIkanView } from './components/KesehatanIkanView';
import { ManajemenInternalView } from './components/ManajemenInternalView';
import { AkuntansiView } from './components/AkuntansiView';
import { InformasiPasarView } from './components/InformasiPasarView';
import { LoginView } from './components/LoginView';
import { MonitoringAirKelompokView } from './components/MonitoringAirKelompokView';

const MainLayout: React.FC = () => {
  const { darkMode, isLoggedIn } = useApp();
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

  // Render view conditionally based on active tab
  const renderActiveView = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardView />;
      case 'seeds':
        return <PenyediaanBenihView />;
      case 'health':
        return <KesehatanIkanView />;
      case 'group_water':
        return <MonitoringAirKelompokView />;
      case 'internal':
        return <ManajemenInternalView />;
      case 'finance':
        return <AkuntansiView />;
      case 'market':
        return <InformasiPasarView />;
      default:
        return <DashboardView />;
    }
  };

  if (!isLoggedIn) {
    return (
      <div className={darkMode ? 'dark' : ''}>
        <LoginView />
      </div>
    );
  }

  return (
    <div className={darkMode ? 'dark' : ''}>
      <div className="flex min-h-screen w-full bg-slate-50 text-slate-800 transition-colors duration-200 dark:bg-slate-900 dark:text-slate-100">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          isOpen={sidebarOpen}
          setIsOpen={setSidebarOpen}
        />

        {/* Main Section */}
        <div className="flex flex-1 flex-col overflow-hidden">
          {/* Top Navbar */}
          <Topbar activeTab={activeTab} setSidebarOpen={setSidebarOpen} />

          {/* Main View Area */}
          <main className="flex-1 p-6 md:p-8 overflow-y-auto max-w-7xl w-full mx-auto">
            {renderActiveView()}
          </main>
        </div>
      </div>
    </div>
  );
};

export default function App() {
  return (
    <AppProvider>
      <MainLayout />
    </AppProvider>
  );
}
