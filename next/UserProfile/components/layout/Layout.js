import { useContext } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import GlobalContext from '../../pages/store/globalContext';

function Layout({ children }) {
  const router = useRouter();
  const globalCtx = useContext(GlobalContext);

  const navigation = [
    { name: 'Users', href: '/', icon: '👥' },
    { name: 'Admin Catalog', href: '/admin/catalog', icon: '📦' },
  ];

  const isActive = (href) => {
    if (href === '/') return router.pathname === '/';
    return router.pathname.startsWith(href);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex' }}>
      {/* Sidebar */}
      <nav style={{
        width: '280px',
        background: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(10px)',
        borderRight: '1px solid rgba(255, 255, 255, 0.2)',
        padding: '2rem 1.5rem',
        boxShadow: '4px 0 6px -1px rgba(0, 0, 0, 0.1)',
      }}>
        <div style={{ marginBottom: '3rem' }}>
          <h1 style={{ 
            fontSize: '1.5rem', 
            fontWeight: '700',
            background: 'linear-gradient(135deg, #3b82f6 0%, #10b981 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text'
          }}>
            User Manager
          </h1>
          <p style={{ color: '#6b7280', fontSize: '0.875rem', marginTop: '0.5rem' }}>
             Dashboard
          </p>
        </div>

        <ul style={{ listStyle: 'none', padding: 0 }}>
          {navigation.map((item) => (
            <li key={item.name} style={{ marginBottom: '0.5rem' }}>
              <Link href={item.href}>
                <span style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  padding: '0.75rem 1rem',
                  borderRadius: '12px',
                  textDecoration: 'none',
                  color: isActive(item.href) ? '#1e40af' : '#64748b',
                  background: isActive(item.href) ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
                  fontWeight: isActive(item.href) ? '600' : '500',
                  transition: 'all 0.2s ease',
                  cursor: 'pointer'
                }}>
                  <span style={{ fontSize: '1.25rem' }}>{item.icon}</span>
                  {item.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {/* Main Content */}
      <main style={{ 
        flex: 1, 
        padding: '2rem',
        overflow: 'auto'
      }}>
        <div className="container">
          {children}
        </div>
      </main>
    </div>
  );
}

export default Layout;