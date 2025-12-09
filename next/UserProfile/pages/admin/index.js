// pages/admin/index.js
import { useContext, useState } from 'react';
import GlobalContext from '../store/globalContext';
import classes from '../../components/meetups/NewMeetupForm.module.css';

export default function AdminOrdersPage() {
  const globalCtx = useContext(GlobalContext);
  const { orderItems } = globalCtx.theGlobalObject;

  const [name, setName] = useState('');
  const [price, setPrice] = useState('');

  async function submitHandler(e) {
    e.preventDefault();
    if (!name.trim()) return;

    await globalCtx.updateGlobals({
      cmd: 'addOrderItem',
      newVal: { name, price },
    });

    setName('');
    setPrice('');
  }

  async function deleteItem(id) {
    await globalCtx.updateGlobals({ cmd: 'deleteOrderItem', itemId: id });
  }

  return (
    <section className={classes.form}>
      <h1>Admin: Order Items Catalog</h1>

      <form onSubmit={submitHandler}>
        <div className={classes.control}>
          <label>Item name</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>
        <div className={classes.control}>
          <label>Price (€)</label>
          <input
            type="number"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
        </div>
        <div className={classes.actions}>
          <button type="submit">Add item</button>
        </div>
      </form>

      <h2 style={{ marginTop: '2rem' }}>Current Catalog</h2>
      {orderItems.length === 0 && <p>No items in catalog yet.</p>}
      <ul>
        {orderItems.map((item) => (
          <li
            key={item.itemId}
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '0.5rem 0',
              borderBottom: '1px solid #ccc',
            }}
          >
            <span>
              {item.name} – €{item.price}
            </span>
            <button type="button" onClick={() => deleteItem(item.itemId)}>
              Delete
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}
