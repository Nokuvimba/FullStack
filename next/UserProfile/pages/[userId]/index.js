import { useRouter } from 'next/router';
import { useContext, useState } from 'react';
import GlobalContext from '../store/globalContext';
import MeetupDetail from '../../components/meetups/MeetupDetail';
import ordersClasses from '../../components/ui/UserOrders.module.css';

// POPUP (no default export here)
function ConfirmPopup({ message, onOk, onCancel }) {
  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0,0,0,0.4)',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        zIndex: 1000,
      }}
    >
      <div
        style={{
          background: 'white',
          padding: '1rem',
          borderRadius: '4px',
          minWidth: '300px',
        }}
      >
        <p>{message}</p>
        <button onClick={onOk}>OK</button>{' '}
        <button onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}

export default function UserDetailPage() {
  const globalCtx = useContext(GlobalContext);
  const router = useRouter();
  const [showPopup, setShowPopup] = useState(false);

  const userId = (router.query.userId || '').toString().trim();
  const { users, orderItems } = globalCtx.theGlobalObject;

  const user = users.find((u) => (u.userId || '').trim() === userId);

  // local editable copy of orders
  const [orders, setOrders] = useState(user?.orders || []);
  const [selectedItemId, setSelectedItemId] = useState('');

  if (!user) {
    return <div>User not found.</div>;
  }

  function handleDeleteClick() {
    setShowPopup(true);
  }

  async function handleConfirmDelete() {
    await globalCtx.updateGlobals({ cmd: 'deleteUser', userId: user.userId });
    setShowPopup(false);
    router.push('/');
  }

  function handleCancelDelete() {
    setShowPopup(false);
  }

  function goToEditPage() {
    router.push(`/edit-user/${user.userId}`);
  }

  // ----- ORDERS LOGIC -----

  function addOrderLine() {
    if (!selectedItemId) return;
    const item = orderItems.find((it) => it.itemId === selectedItemId);
    if (!item) return;

    // if already exists, just increment quantity
    const existingIndex = orders.findIndex(
      (ord) => ord.itemId === selectedItemId
    );
    if (existingIndex !== -1) {
      const copy = orders.map((o, idx) =>
        idx === existingIndex
          ? { ...o, quantity: o.quantity + 1 }
          : o
      );
      setOrders(copy);
      return;
    }

    setOrders((prev) => [
      ...prev,
      {
        itemId: item.itemId,
        name: item.name,
        price: item.price,
        quantity: 1,
      },
    ]);
  }

  function changeQuantity(itemId, delta) {
    setOrders((prev) =>
      prev
        .map((ord) =>
          ord.itemId === itemId
            ? { ...ord, quantity: Math.max(0, ord.quantity + delta) }
            : ord
        )
        .filter((ord) => ord.quantity > 0)
    );
  }

  function deleteOrderLine(itemId) {
    setOrders((prev) => prev.filter((ord) => ord.itemId !== itemId));
  }

  const totalAmount = orders.reduce(
    (sum, ord) => sum + ord.price * ord.quantity,
    0
  );

  async function saveOrders() {
    const updatedUser = {
      ...user,
      orders,
    };
    await globalCtx.updateGlobals({ cmd: 'updateUser', newVal: updatedUser });
    // optionally show a message
  }

  return (
    <>
      <MeetupDetail
        image={user.avatar}
        title={user.name}
        address={user.email}
        description={user.bio}
      />

      <div style={{ marginTop: '1rem', textAlign: 'center' }}>
        <button onClick={goToEditPage}>Edit User</button>
      </div>

      <div style={{ marginTop: '0.5rem', textAlign: 'center' }}>
        <button onClick={handleDeleteClick}>Delete User</button>
      </div>

      {/* ----- ORDERS SECTION ----- */}
      <section className={ordersClasses.container}>
        <div className={ordersClasses.header}>
          <h2>Orders</h2>
          <span>Total: €{totalAmount}</span>
        </div>

        {orders.length === 0 ? (
          <p>No orders yet for this user.</p>
        ) : (
          <ul className={ordersClasses.list}>
            {orders.map((ord) => (
              <li key={ord.itemId} className={ordersClasses.itemRow}>
                <div className={ordersClasses.itemInfo}>
                  <div>{ord.name}</div>
                  <small>€{ord.price} each</small>
                </div>
                <div className={ordersClasses.qtyControls}>
                  <button
                    className={ordersClasses.qtyButton}
                    type="button"
                    onClick={() => changeQuantity(ord.itemId, -1)}
                  >
                    –
                  </button>
                  <span>{ord.quantity}</span>
                  <button
                    className={ordersClasses.qtyButton}
                    type="button"
                    onClick={() => changeQuantity(ord.itemId, +1)}
                  >
                    +
                  </button>
                  <button
                    className={ordersClasses.deleteButton}
                    type="button"
                    onClick={() => deleteOrderLine(ord.itemId)}
                  >
                    Delete
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {/* Add new order line from catalog */}
        <div className={ordersClasses.addRow}>
          <select
            value={selectedItemId}
            onChange={(e) => setSelectedItemId(e.target.value)}
          >
            <option value="">Select product...</option>
            {orderItems.map((item) => (
              <option key={item.itemId} value={item.itemId}>
                {item.name} – €{item.price}
              </option>
            ))}
          </select>
          <button type="button" onClick={addOrderLine}>
            Add to Orders
          </button>
        </div>

        <div className={ordersClasses.saveRow}>
          <button type="button" onClick={saveOrders}>
            Save Orders
          </button>
        </div>
      </section>

      {showPopup && (
        <ConfirmPopup
          message="Are you sure you want to delete this user profile?"
          onOk={handleConfirmDelete}
          onCancel={handleCancelDelete}
        />
      )}
    </>
  );
}