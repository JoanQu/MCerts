import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';
import { getCertById } from '../../config/certifications';

const certPages = ['/study', '/quiz', '/progress', '/bookmarks'];

export default function Layout() {
  const location = useLocation();
  const showHeader = certPages.some((p) => location.pathname.startsWith(p));
  const cert = getCertById('md-102');

  return (
    <div className="flex min-h-screen bg-navy-950 text-white">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {showHeader && <Header cert={cert} />}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
