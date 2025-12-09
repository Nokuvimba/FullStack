import { useContext, useState } from 'react';
import GlobalContext from './store/globalContext';
import MeetupList from '../components/meetups/MeetupList';

function OrdersButton({ noOfOrders }) {
  // purely presentational – uses props only
  return <button>Orders: {noOfOrders}</button>;
}

function HomePage() {
  const globalCtx = useContext(GlobalContext);
  const { users, dataLoaded, noOfOrders } = globalCtx.theGlobalObject;

  const [timer1, setTimer1] = useState();

  function incrementOrders() {
    globalCtx.updateGlobals({ cmd: 'incrementOrders' });
  }

  function startTimer() {
    if (!timer1) {
      const id = setInterval(incrementOrders, 1000);
      setTimer1(id);
    }
  }

  function stopTimer() {
    if (timer1) {
      clearInterval(timer1);
      setTimer1(undefined);
    }
  }

  if (!dataLoaded) {
    return <div>Loading data from database, please wait . . . </div>;
  }

  return (
    <div>
      <section>
        <h1>User Profiles</h1>
      </section>

      <section style={{ marginBottom: '2rem' }}>
        <h2>Orders Timer Demo</h2>
        <p>
          This button shows how props update when the parent&apos;s <code>state</code> changes.
        </p>
        <OrdersButton noOfOrders={noOfOrders} />
        <div style={{ marginTop: '1rem' }}>
          <button onClick={startTimer}>Start Orders Timer</button>{' '}
          <button onClick={stopTimer}>Stop Orders Timer</button>
        </div>
      </section>

      <section>
        <h2>All Users</h2>
        <MeetupList meetups={users} />
      </section>
    </div>
  );
}

export default HomePage;
