import type { ReactNode } from 'react';
import Sidebar from './Sidebar';
import TopBar from './TopBar';

export default function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen bg-nw-bg">
      <Sidebar />
      <TopBar />
      <main className="ml-16 mt-14 p-6 lg:ml-56">
        {children}
      </main>
    </div>
  );
}
