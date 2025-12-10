import { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import Link from 'next/link';
import GlobalContext from '../store/globalContext';
import Layout from '../../components/layout/Layout';

function ConfirmModal({ message, onConfirm, onCancel }) {
  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.5)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    }}>
      <div className="card p-6" style={{ minWidth: '400px' }}>
        <h3 style={{ marginBottom: '1rem' }}>Confirm Action</h3>
        <p style={{ marginBottom: '2rem', color: '#6b7280' }}>{message}</p>
        <div className="flex gap-4 justify-end">
          <button onClick={onCancel} className="btn btn-secondary">
            Cancel
          </button>
          <button onClick={onConfirm} className="btn btn-danger">
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}

export default function UserDetailPage() {
  const globalCtx = useContext(GlobalContext);
  const router = useRouter();
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const userId = (router.query.userId || '').toString().trim();
  const { users, orderItems } = globalCtx.theGlobalObject;

  const user = users.find((u) => (u.userId || '').trim() === userId);
  const [orders, setOrders] = useState(user?.orders || []);
  const [selectedItemId, setSelectedItemId] = useState('');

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

  async function handleDeleteUser() {
    await globalCtx.updateGlobals({ cmd: 'deleteUser', userId: user.userId });
    setShowDeleteModal(false);
    router.push('/');
  }

  function addOrderLine() {
    if (!selectedItemId) return;
    const item = orderItems.find((it) => it.itemId === selectedItemId);
    if (!item) return;

    const existingIndex = orders.findIndex(ord => ord.itemId === selectedItemId);
    if (existingIndex !== -1) {
      const copy = orders.map((o, idx) =>
        idx === existingIndex ? { ...o, quantity: o.quantity + 1 } : o
      );
      setOrders(copy);
      return;
    }

    setOrders(prev => [...prev, {
      itemId: item.itemId,
      name: item.name,
      price: item.price,
      quantity: 1,
    }]);
    setSelectedItemId('');
  }

  function changeQuantity(itemId, delta) {
    setOrders(prev =>
      prev
        .map(ord => ord.itemId === itemId
          ? { ...ord, quantity: Math.max(0, ord.quantity + delta) }
          : ord
        )
        .filter(ord => ord.quantity > 0)
    );
  }

  function deleteOrderLine(itemId) {
    setOrders(prev => prev.filter(ord => ord.itemId !== itemId));
  }

  const totalAmount = orders.reduce((sum, ord) => sum + ord.price * ord.quantity, 0);

  async function payForOrders() {
    // Simulate payment processing
    const updatedUser = { ...user, orders };
    await globalCtx.updateGlobals({ cmd: 'updateUser', newVal: updatedUser });
    alert('Payment processed successfully!');
  }

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Link href="/" className="btn btn-secondary">
          ← Back
        </Link>
        <h1>User Profile</h1>
      </div>

      {/* User Header */}
      <div className="card p-6 mb-6">
        <div className="flex items-start gap-6">
          <img 
            src={user.image || user.avatar || 'https://via.placeholder.com/96x96/e5e7eb/6b7280?text=' + (user.name?.charAt(0) || 'U')} 
            alt={user.name}
            className="avatar avatar-lg"
          />
          <div className="flex-1">
            <h2 style={{ marginBottom: '0.5rem' }}>{user.name}</h2>
            <p className="text-gray-500 mb-4">{user.email}</p>
            {user.bio && <p className="text-gray-600">{user.bio}</p>}
          </div>
          <div className="flex gap-2">
            <Link href={`/edit-user/${user.userId}`} className="btn btn-secondary">
              Edit Profile
            </Link>
            <button 
              onClick={() => setShowDeleteModal(true)} 
              className="btn btn-danger"
            >
              Delete User
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {/* Account Section */}
        <div className="card p-6">
          <h3 className="mb-4">Account Information</h3>
          <div className="mb-4">
            <div className="text-sm text-gray-500 mb-1">Account Number</div>
            <div className="font-mono text-lg">{user.accountNumber || 'N/A'}</div>
          </div>
          <div className="mb-4">
            <div className="text-sm text-gray-500 mb-1">Current Balance</div>
            <div className="text-2xl font-semibold text-green-600">
              €{(1000 - (user.orders?.reduce((sum, order) => sum + (order.price * order.quantity), 0) || 0)).toFixed(2)}
            </div>
          </div>
          <Link 
            href={`/transactions/${user.userId}`}
            className="btn btn-primary"
          >
            View Transactions
          </Link>
        </div>

        {/* Orders Section */}
        <div className="card p-6">
          <div className="flex justify-between items-center mb-4">
            <h3>Orders</h3>
            <div className="text-lg font-semibold text-blue-600">
              Total: €{totalAmount.toFixed(2)}
            </div>
          </div>

          {orders.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="space-y-3 mb-4">
              {orders.map((ord) => (
                <div key={ord.itemId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div>
                    <div className="font-medium">{ord.name}</div>
                    <div className="text-sm text-gray-500">€{ord.price} each</div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => changeQuantity(ord.itemId, -1)}
                      className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-medium">{ord.quantity}</span>
                    <button 
                      onClick={() => changeQuantity(ord.itemId, 1)}
                      className="w-8 h-8 rounded-full bg-white border flex items-center justify-center hover:bg-gray-100"
                    >
                      +
                    </button>
                    <button 
                      onClick={() => deleteOrderLine(ord.itemId)}
                      className="ml-2 text-red-600 hover:text-red-800"
                    >
                      🗑️
                    </button>
                    <div className="ml-2 font-medium">€{(ord.price * ord.quantity).toFixed(2)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Add Item */}
          <div className="flex gap-2 mb-4">
            <select 
              value={selectedItemId}
              onChange={(e) => setSelectedItemId(e.target.value)}
              className="form-select flex-1"
            >
              <option value="">Select product...</option>
              {orderItems.map((item) => (
                <option key={item.itemId} value={item.itemId}>
                  {item.name} – €{item.price}
                </option>
              ))}
            </select>
            <button onClick={addOrderLine} className="btn btn-secondary">
              Add
            </button>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2">
            <button onClick={payForOrders} className="btn btn-primary flex-1">
              Pay for Orders
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showDeleteModal && (
        <ConfirmModal
          message="Are you sure you want to delete this user? This action cannot be undone."
          onConfirm={handleDeleteUser}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

    </Layout>
  );
}