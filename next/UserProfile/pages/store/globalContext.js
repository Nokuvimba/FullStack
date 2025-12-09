// Lets do all database stuff here and just share this global context with the rest of the App
// - so no database code anywhere else in our App
// - every CRUD function the App needs to do is in here, in one place
// - makes debugging etc so much easier
// - all external connections still have to go through /api routes 

import { createContext, useState, useEffect } from 'react';

const GlobalContext = createContext();

export function GlobalContextProvider(props) {
  const [globals, setGlobals] = useState({
    aString: 'init val',
    count: 0,
    hideHamMenu: true,
    users: [],
    orderItems: [],   
    dataLoaded: false,
    noOfOrders: 0,   // for the timer demo
  });

  // Load all users on startup
  useEffect(() => {
    getAllUsers();
    getAllOrderItems();
  }, []);

  async function getAllUsers() {
    const response = await fetch('/api/users', {
      method: 'GET',
    });
    const data = await response.json();
    setGlobals((previousGlobals) => {
      const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
      newGlobals.users = data.users || [];
      newGlobals.dataLoaded = true;
      return newGlobals;
    });
  }

  async function getAllOrderItems() {
  const response = await fetch('/api/order-items', {
    method: 'GET',
  });
  const data = await response.json();
  setGlobals((previousGlobals) => {
    const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
    newGlobals.orderItems = data.items || [];
    return newGlobals;
  });
}

  // COMMAND HANDLER
  async function editGlobalData(command) {
    // toggle hamburger menu
    if (command.cmd === 'hideHamMenu') {
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.hideHamMenu = command.newVal;
        return newGlobals;
      });
    }

    // CREATE USER
    if (command.cmd === 'addUser') {
      // ensure we have a userId
      const newUser = {
        ...command.newVal,
        userId:
          command.newVal.userId || `user-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        orders: command.newVal.orders || [],
      };

      const response = await fetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
        headers: { 'Content-Type': 'application/json' },
      });

      // we ignore the response for now, but could check status
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.users.push(newUser);
        return newGlobals;
      });
    }

    // UPDATE USER
    if (command.cmd === 'updateUser') {
      const updatedUser = command.newVal; // must contain userId

      const response = await fetch('/api/users', {
        method: 'PUT',
        body: JSON.stringify(updatedUser),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.users = newGlobals.users.map((u) =>
          u.userId === updatedUser.userId ? updatedUser : u
        );
        return newGlobals;
      });
    }

    // DELETE USER
    if (command.cmd === 'deleteUser') {
      const id = command.userId;

      const response = await fetch('/api/users', {
        method: 'DELETE',
        body: JSON.stringify({ userId: id }),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.users = newGlobals.users.filter((u) => u.userId !== id);
        return newGlobals;
      });
    }

    // ORDERS TIMER DEMO – increment orders in parent state
    if (command.cmd === 'incrementOrders') {
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.noOfOrders = newGlobals.noOfOrders + 1;
        return newGlobals;
      });
    }
    // ADD catalog item (admin)
    if (command.cmd === 'addOrderItem') {
      const newItem = {
        itemId:
          command.newVal.itemId ||
          `item-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name: command.newVal.name,
        price: Number(command.newVal.price) || 0,
      };

      const response = await fetch('/api/order-items', {
        method: 'POST',
        body: JSON.stringify(newItem),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.orderItems.push(newItem);
        return newGlobals;
      });
    }

    // DELETE catalog item (admin)
    if (command.cmd === 'deleteOrderItem') {
      const id = command.itemId;

      const response = await fetch('/api/order-items', {
        method: 'DELETE',
        body: JSON.stringify({ itemId: id }),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.orderItems = newGlobals.orderItems.filter(
          (it) => it.itemId !== id
        );
        return newGlobals;
      });
}

    
  }

  const context = {
    updateGlobals: editGlobalData,
    theGlobalObject: globals,
  };

  return (
    <GlobalContext.Provider value={context}>
      {props.children}
    </GlobalContext.Provider>
  );
}

export default GlobalContext;
