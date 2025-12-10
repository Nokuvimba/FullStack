import { useContext } from 'react';
import Link from 'next/link';
import GlobalContext from './store/globalContext';
import Layout from '../components/layout/Layout';
import UserCard from '../components/ui/UserCard';

function HomePage() {
  const globalCtx = useContext(GlobalContext);
  const { users, dataLoaded } = globalCtx.theGlobalObject;

  if (!dataLoaded) {
    return (
      <Layout>
        <div className="loading">
          <div style={{ textAlign: 'center' }}>
            <div style={{ 
              width: '40px', 
              height: '40px', 
              border: '3px solid #e2e8f0', 
              borderTop: '3px solid #3b82f6', 
              borderRadius: '50%', 
              animation: 'spin 1s linear infinite',
              margin: '0 auto 1rem'
            }}></div>
            <p>Loading users...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1>User Management</h1>
          <p className="text-gray-500">Manage user profiles, orders, and accounts</p>
        </div>
        <Link href="/new-user" className="btn btn-primary">
          <span>
            <span style={{ fontSize: '1.25rem', marginRight: '0.5rem' }}>+</span>
            Add New User
          </span>
        </Link>
      </div>

      {users.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👥</div>
          <h3>No users yet</h3>
          <p>Get started by adding your first user</p>
          <Link href="/new-user" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            <span>Add New User</span>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-6">
          {users.map((user) => (
            <UserCard key={user.userId} user={user} />
          ))}
        </div>
      )}
    </Layout>
  );
}

export default HomePage;