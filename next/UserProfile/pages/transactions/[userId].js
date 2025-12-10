import { useRouter } from 'next/router';
import { useContext } from 'react';
import Link from 'next/link';
import GlobalContext from '../store/globalContext';
import Layout from '../../components/layout/Layout';

export default function TransactionsPage() {
  const router = useRouter();
  const globalCtx = useContext(GlobalContext);
  const userId = (router.query.userId || '').toString().trim();
  const { users } = globalCtx.theGlobalObject;

  const user = users.find((u) => (u.userId || '').trim() === userId);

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

  // Calculate order-related transactions
  const orderTotal = user.orders?.reduce((sum, order) => sum + (order.price * order.quantity), 0) || 0;
  const startingBalance = 1000;
  const currentBalance = startingBalance - orderTotal;
  
  const transactions = [
    {
      id: 1,
      date: new Date().toISOString(),
      type: 'deposit',
      amount: startingBalance,
      description: 'Initial account deposit'
    },
    ...(orderTotal > 0 ? [{
      id: 2,
      date: new Date(Date.now() - 86400000).toISOString(),
      type: 'payment',
      amount: -orderTotal,
      description: `Payment for ${user.orders?.length || 0} order items`
    }] : [])
  ];

  return (
    <Layout>
      <div className="flex items-center gap-4 mb-6">
        <Link href={`/${userId}`} className="btn btn-secondary">
          ← Back to Profile
        </Link>
        <h1>Transaction History</h1>
      </div>

      <div className="card p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2>{user.name}</h2>
            <p className="text-gray-500">Account: {user.accountNumber}</p>
          </div>
          <div className="text-right">
            <div className="text-sm text-gray-500">Current Balance</div>
            <div className="text-3xl font-bold text-green-600">
              €{currentBalance.toFixed(2)}
            </div>
          </div>
        </div>
      </div>

      <div className="card p-6">
        <h3 className="mb-6">Recent Transactions</h3>
        
        {transactions.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📊</div>
            <p>No transactions yet</p>
          </div>
        ) : (
          <div className="space-y-3">
            {transactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center text-white ${
                    transaction.type === 'deposit' ? 'bg-green-500' :
                    transaction.type === 'payment' ? 'bg-red-500' :
                    'bg-blue-500'
                  }`}>
                    {transaction.type === 'deposit' ? '↓' :
                     transaction.type === 'payment' ? '↑' : '↔'}
                  </div>
                  <div>
                    <div className="font-medium capitalize">{transaction.type}</div>
                    <div className="text-sm text-gray-500">{transaction.description}</div>
                    <div className="text-xs text-gray-400">
                      {new Date(transaction.date).toLocaleString()}
                    </div>
                  </div>
                </div>
                <div className={`text-lg font-semibold ${
                  transaction.amount > 0 ? 'text-green-600' : 'text-red-600'
                }`}>
                  {transaction.amount > 0 ? '+' : ''}€{Math.abs(transaction.amount).toFixed(2)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Transaction Summary */}
      <div className="grid grid-cols-3 gap-4 mt-6">
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-green-600">
            +€{transactions.filter(t => t.amount > 0).reduce((sum, t) => sum + t.amount, 0).toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">Total Income</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-red-600">
            -€{Math.abs(transactions.filter(t => t.amount < 0).reduce((sum, t) => sum + t.amount, 0)).toFixed(2)}
          </div>
          <div className="text-sm text-gray-500">Total Expenses</div>
        </div>
        <div className="card p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">{transactions.length}</div>
          <div className="text-sm text-gray-500">Total Transactions</div>
        </div>
      </div>
    </Layout>
  );
}