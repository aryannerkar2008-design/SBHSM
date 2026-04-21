import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function DashboardLayout() {
  return (
    <div
      className="flex h-screen overflow-hidden"
      style={{ background: '#0f172a' }}
    >
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Navbar />
        <main
          className="flex-1 overflow-x-hidden overflow-y-auto p-6"
          style={{ background: '#0f172a' }}
        >
          <Outlet />
        </main>
      </div>
    </div>
  );
}
