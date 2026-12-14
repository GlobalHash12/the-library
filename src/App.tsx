/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { TelegramHeader } from './components/TelegramHeader';
import { BottomNav } from './components/BottomNav';
import { StorefrontView } from './components/StorefrontView';
import { LibraryView } from './components/LibraryView';
import { SettingsView } from './components/SettingsView';
import { BookReaderModal } from './components/BookReaderModal';
import { FloatingAdBanner } from './components/FloatingAdBanner';

const MainLayout: React.FC = () => {
  const { currentTab, activeReaderLaunch } = useApp();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-amber-500/30 selection:text-amber-200">
      <TelegramHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6">
        {currentTab === 'store' && <StorefrontView />}
        {currentTab === 'library' && <LibraryView />}
        {currentTab === 'settings' && <SettingsView />}
      </main>

      {!activeReaderLaunch && <FloatingAdBanner variant="storefront" />}

      <BookReaderModal />

      <BottomNav />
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
