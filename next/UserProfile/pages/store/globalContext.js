// pages/store/globalContext.js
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
    noOfOrders: 0, // for the timer demo
  });

  // Load all users + catalog items on startup
  useEffect(() => {
    getAllUsers();
    getAllOrderItems();
  }, []);

  // ---------- LOADERS ----------

  async function getAllUsers() {
    try {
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
    } catch (err) {
      console.error('Error loading users:', err);
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.dataLoaded = true;
        return newGlobals;
      });
    }
  }

  async function getAllOrderItems() {
    try {
      const response = await fetch('/api/order-items', {
        method: 'GET',
      });
      const data = await response.json();
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.orderItems = data.items || [];
        return newGlobals;
      });
    } catch (err) {
      console.error('Error loading order items:', err);
    }
  }

  // ---------- COMMAND HANDLER ----------

  async function editGlobalData(command) {
    // TOGGLE HAMBURGER MENU
    if (command.cmd === 'hideHamMenu') {
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.hideHamMenu = command.newVal;
        return newGlobals;
      });
      return;
    }

    // CREATE USER (with account creation)
    if (command.cmd === 'addUser') {
      // 1. generate an account number, e.g. "TA1234"
      const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const prefix =
        letters[Math.floor(Math.random() * letters.length)] +
        letters[Math.floor(Math.random() * letters.length)];
      const digits = Math.floor(1000 + Math.random() * 9000); // 4 digits
      const accountNumber = `${prefix}${digits}`;

      // 2. create account via our proxy
      const accountResp = await fetch('/api/accounts', {
        method: 'POST',
        body: JSON.stringify({
          accountNumber,
          accountName: command.newVal.name,
          openingBalance: 1000, // e.g. give them €1000 to start
        }),
        headers: { 'Content-Type': 'application/json' },
      });

      const accountData = await accountResp.json();
      // you could add error checking here if accountResp.ok === false

      // 3. create the user with that accountNumber
      const newUser = {
        ...command.newVal,
        userId:
          command.newVal.userId ||
          `user-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        accountNumber: accountData.accountNumber,
        orders: command.newVal.orders || [],
      };

      const response = await fetch('/api/users', {
        method: 'POST',
        body: JSON.stringify(newUser),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json(); // ignore response body for now

      setGlobals((prev) => {
        const newGlobals = JSON.parse(JSON.stringify(prev));
        newGlobals.users.push(newUser);
        return newGlobals;
      });

      return;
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

      return;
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

      return;
    }

    // ORDERS TIMER DEMO – increment orders in parent state
    if (command.cmd === 'incrementOrders') {
      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.noOfOrders = newGlobals.noOfOrders + 1;
        return newGlobals;
      });
      return;
    }

    // ADD catalog item (admin)
    if (command.cmd === 'addOrderItem') {
      const newItem = {
        itemId:
          command.newVal.itemId ||
          `item-${Date.now()}-${Math.random().toString(16).slice(2)}`,
        name: command.newVal.name,
        price: Number(command.newVal.price) || 0,
        image: command.newVal.image || '',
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

      return;
    }

    // UPDATE catalog item (admin)
    if (command.cmd === 'updateOrderItem') {
      const updatedItem = command.newVal;

      const response = await fetch('/api/order-items', {
        method: 'PUT',
        body: JSON.stringify(updatedItem),
        headers: { 'Content-Type': 'application/json' },
      });
      await response.json();

      setGlobals((previousGlobals) => {
        const newGlobals = JSON.parse(JSON.stringify(previousGlobals));
        newGlobals.orderItems = newGlobals.orderItems.map((item) =>
          item.itemId === updatedItem.itemId ? updatedItem : item
        );
        return newGlobals;
      });

      return;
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

      return;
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