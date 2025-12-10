import { useRouter } from 'next/router';
import { useContext, useState, useEffect } from 'react';
import Link from 'next/link';
import GlobalContext from '../store/globalContext';
import Layout from '../../components/layout/Layout';

function CountdownTimer({ seconds, onTimeout }) {
  const [timeLeft, setTimeLeft] = useState(seconds);

  useEffect(() => {
    if (timeLeft <= 0) {
      onTimeout();
      return;
    }

    const timer = setTimeout(() => {
      setTimeLeft(timeLeft - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [timeLeft, onTimeout]);

  const percentage = (timeLeft / seconds) * 100;

  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 transform -rotate-90" viewBox="0 0 36 36">
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="2"
          />
          <path
            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
            fill="none"
            stroke={timeLeft <= 10 ? '#ef4444' : '#3b82f6'}
            strokeWidth="2"
            strokeDasharray={`${percentage}, 100`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={`text-lg font-bold ${timeLeft <= 10 ? 'text-red-600' : 'text-blue-600'}`}>
            {timeLeft}
          </span>
        </div>
      </div>
      <div>
        <div className="font-medium">Auto-logout Timer</div>
        <div className="text-sm text-gray-500">
          You will be logged out when the timer reaches 0
        </div>
      </div>
    </div>
  );
}

export default function EditUserPage() {
  const globalCtx = useContext(GlobalContext);
  const router = useRouter();
  const userId = (router.query.userId || '').toString().trim();
  const { users } = globalCtx.theGlobalObject;

  const user = users.find((u) => (u.userId || '').trim() === userId);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    image: '',
    bio: ''
  });

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        email: user.email || '',
        image: user.image || user.avatar || '',
        bio: user.bio || ''
      });
    }
  }, [user]);

  function handleInputChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  async function handleSave() {
    const updatedUser = {
      ...user,
      ...formData
    };
    await globalCtx.updateGlobals({ cmd: 'updateUser', newVal: updatedUser });
    router.push(`/${userId}`);
  }

  function handleTimeout() {
    router.push('/');
  }

  if (!user) {
    return (
      <Layout>
        <div className="empty-state">
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>❌</div>
          <h3>User not found</h3>
          <Link href="/" className="btn btn-primary" style={{ marginTop: '1rem' }}>
            Back to Users
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/${userId}`} className="btn btn-secondary">
          ← Back
        </Link>
        <h1>Edit User Profile</h1>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <CountdownTimer seconds={60} onTimeout={handleTimeout} />
          
          <div className="card p-6">
            <h3 className="mb-6">Profile Information</h3>
            
            <div className="form-group">
              <label className="form-label">Name</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                className="form-input"
                placeholder="Enter full name"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                className="form-input"
                placeholder="Enter email address"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Avatar URL</label>
              <input
                type="url"
                value={formData.image}
                onChange={(e) => handleInputChange('image', e.target.value)}
                className="form-input"
                placeholder="https://example.com/avatar.jpg"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                value={formData.bio}
                onChange={(e) => handleInputChange('bio', e.target.value)}
                className="form-input"
                rows="4"
                placeholder="Tell us about yourself..."
              />
            </div>

            <div className="flex gap-4">
              <button onClick={handleSave} className="btn btn-primary flex-1">
                Save Changes
              </button>
              <Link href={`/${userId}`} className="btn btn-secondary flex-1">
                Cancel Edit
              </Link>
            </div>
          </div>
        </div>

        <div>
          <div className="card p-6">
            <h3 className="mb-4">Preview</h3>
            <div className="flex items-start gap-4">
              <img 
                src={formData.image || 'https://via.placeholder.com/64x64/e5e7eb/6b7280?text=' + (formData.name?.charAt(0) || 'U')} 
                alt={formData.name || 'User'}
                className="avatar avatar-md"
                onError={(e) => {
                  e.target.src = 'https://via.placeholder.com/64x64/e5e7eb/6b7280?text=U';
                }}
              />
              <div>
                <h4 style={{ marginBottom: '0.25rem' }}>
                  {formData.name || 'Name not set'}
                </h4>
                <p className="text-gray-500 text-sm mb-2">
                  {formData.email || 'Email not set'}
                </p>
                <p className="text-gray-600 text-sm">
                  {formData.bio || 'No bio provided'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
