import Link from 'next/link';

function UserCard({ user }) {
  const orderCount = user.orders?.length || 0;
  const orderTotal = user.orders?.reduce((sum, order) => sum + (order.price * order.quantity), 0) || 0;
  const balance = 1000 - orderTotal; // Starting balance minus order payments

  return (
    <div className="card p-6">
      <div className="flex items-center gap-4 mb-4">
        <img 
          src={user.image || user.avatar || 'https://via.placeholder.com/64x64/e5e7eb/6b7280?text=' + (user.name?.charAt(0) || 'U')} 
          alt={user.name}
          className="avatar avatar-md"
        />
        <div className="flex-1">
          <h3 style={{ marginBottom: '0.25rem', fontSize: '1.125rem' }}>
            {user.name}
          </h3>
          <p className="text-gray-500 text-sm">{user.email}</p>
        </div>
      </div>

      <div className="flex gap-2 mb-4">
        <span className="badge badge-blue">
          {orderCount} {orderCount === 1 ? 'order' : 'orders'}
        </span>
        <span className="badge badge-green">
          €{balance.toFixed(2)}
        </span>
      </div>

      <Link href={`/${user.userId}`} className="btn btn-primary" style={{ width: '100%' }}>
        View Profile
      </Link>
    </div>
  );
}

export default UserCard;