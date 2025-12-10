import { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import Link from 'next/link';
import GlobalContext from '../store/globalContext';
import Layout from '../../components/layout/Layout';

function NewUserPage() {
  const router = useRouter();
  const globalCtx = useContext(GlobalContext);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    image: '',
    bio: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  function handleInputChange(field, value) {
    setFormData(prev => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name || !formData.email) return;
    
    setIsSubmitting(true);
    try {
      await globalCtx.updateGlobals({ cmd: 'addUser', newVal: formData });
      router.push('/');
    } catch (error) {
      console.error('Error creating user:', error);
      setIsSubmitting(false);
    }
  }

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/" className="btn btn-secondary">
          ← Back
        </Link>
        <h1>Create New User</h1>
      </div>

      <div className="grid grid-cols-2 gap-6">
        <div>
          <div className="card p-6">
            <h3 className="mb-6">User Information</h3>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="form-input"
                  placeholder="Enter full name"
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                  className="form-input"
                  placeholder="Enter email address"
                  required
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
                  placeholder="Tell us about this user..."
                />
              </div>

              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2 text-blue-700">
                  <span>ℹ️</span>
                  <span className="text-sm">
                    A bank account will be automatically created for this user with €1,000 starting balance.
                  </span>
                </div>
              </div>

              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: '100%' }}
                disabled={isSubmitting || !formData.name || !formData.email}
              >
                {isSubmitting ? 'Creating User...' : 'Create User'}
              </button>
            </form>
          </div>
        </div>

        <div>
          <div className="card p-6">
            <h3 className="mb-4">Preview</h3>
            <div className="flex items-start gap-4 mb-6">
              <img 
                src={formData.image || 'https://via.placeholder.com/64x64/e5e7eb/6b7280?text=' + (formData.name?.charAt(0) || 'U')} 
                alt={formData.name || 'New User'}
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
            
            <div className="border-t pt-4">
              <h4 className="mb-3">Account Details</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">Account Number:</span>
                  <span className="font-mono">Auto-generated</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Starting Balance:</span>
                  <span className="font-semibold text-green-600">€1,000.00</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Orders:</span>
                  <span>0 orders</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

export default NewUserPage;