let express = require('express');
let router = express.Router();

let Mongoose = require('mongoose').Mongoose;
let Schema = require('mongoose').Schema;

let oldMong = new Mongoose();
oldMong.connect('mongodb://127.0.0.1:27017/db');

// =============================
//  SCHEMAS & MODELS
// =============================

// Catalog item = something the admin manages
let orderItemSchema = new Schema(
  {
    itemId: String,
    name: String,
    price: Number,
  },
  { collection: 'orderItems' }
);

// Order line associated with a user
let userOrderSchema = new Schema(
  {
    itemId: String,
    name: String, // copy from catalog for easy display
    price: Number,
    quantity: Number,
  },
  { _id: false }
);

// USER PROFILE SCHEMA
let userSchema = new Schema(
  {
    userId: String, // generated on the front‑end
    name: String,
    email: String,
    avatar: String, // image URL
    bio: String,
    // optional link to a bank account (if you decide to add it later)
    accountNumber: String,
    orders: [userOrderSchema],
  },
  { collection: 'users' }
);

// ACCOUNTS + TRANSACTIONS (Mongo version of FastAPI models)

let accountSchema = new Schema(
  {
    accountNumber: { type: String, unique: true, index: true, required: true },
    accountName: { type: String, required: true },
    balance: { type: Number, required: true, default: 0 }, // e.g. euros as Number
    currency: { type: String, required: true, default: 'EUR' },
    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'accounts' }
);

let transactionSchema = new Schema(
  {
    accountId: {
      type: Schema.Types.ObjectId,
      ref: 'accounts',
      index: true,
      required: true,
    },
    txType: { type: String, required: true }, // 'deposit' | 'withdrawal' | 'transfer_out' | 'transfer_in'
    amount: { type: Number, required: true },
    description: { type: String },

    senderAccountId: { type: Schema.Types.ObjectId, ref: 'accounts' },
    senderAccountNumber: { type: String },
    senderName: { type: String },

    receiverAccountId: { type: Schema.Types.ObjectId, ref: 'accounts' },
    receiverAccountNumber: { type: String },
    receiverName: { type: String },

    createdAt: { type: Date, default: Date.now },
  },
  { collection: 'transactions' }
);

let Users = oldMong.model('users', userSchema);
let OrderItems = oldMong.model('orderItems', orderItemSchema);
let Accounts = oldMong.model('accounts', accountSchema);
let Transactions = oldMong.model('transactions', transactionSchema);

// Helper: find account or throw 404-style error
async function getAccountByNumberOr404(accountNumber) {
  const acct = await Accounts.findOne({ accountNumber }).exec();
  if (!acct) {
    const err = new Error('Account number not found');
    err.statusCode = 404;
    throw err;
  }
  return acct;
}

// =============================
//  BASIC ADMIN PAGE
// =============================

router.get('/', async function (req, res, next) {
  res.render('index');
});

// =============================
//  USERS CRUD
// =============================

// CREATE (POST /users)
router.post('/users', async function (req, res, next) {
  try {
    const created = await Users.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ response: 'fail' });
  }
});

// READ ALL (GET /users)
router.get('/users', async function (req, res, next) {
  try {
    const data = await Users.find().lean();
    res.json({ users: data });
  } catch (err) {
    console.error(err);
    res.status(500).json({ users: [] });
  }
});

// READ ONE (GET /users/:id) – using userId field, not Mongo _id
router.get('/users/:id', async function (req, res, next) {
  try {
    const data = await Users.findOne({ userId: req.params.id }).lean();
    if (!data) return res.status(404).json({ message: 'Not found' });
    res.json(data);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'error' });
  }
});

// UPDATE (PUT /users/:id)
router.put('/users/:id', async function (req, res, next) {
  try {
    const updated = await Users.findOneAndUpdate(
      { userId: req.params.id },
      req.body,
      { new: true }
    ).lean();
    if (!updated) return res.status(404).json({ response: 'not_found' });
    res.json(updated);
  } catch (err) {
    console.error(err);
    res.status(500).json({ response: 'fail' });
  }
});

// DELETE (DELETE /users/:id)
router.delete('/users/:id', async function (req, res, next) {
  try {
    const result = await Users.deleteOne({ userId: req.params.id });
    if (result.deletedCount === 0) {
      return res.status(404).json({ response: 'not_found' });
    }
    res.json({ response: 'success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ response: 'fail' });
  }
});

// =============================
//  ORDER ITEM CATALOG (ADMIN)
// =============================

// GET all catalog items
router.get('/order-items', async function (req, res, next) {
  try {
    const items = await OrderItems.find().lean();
    res.json({ items });
  } catch (err) {
    console.error(err);
    res.status(500).json({ items: [] });
  }
});

// CREATE catalog item
router.post('/order-items', async function (req, res, next) {
  try {
    const created = await OrderItems.create(req.body);
    res.status(201).json(created);
  } catch (err) {
    console.error(err);
    res.status(500).json({ response: 'fail' });
  }
});

// DELETE catalog item
router.delete('/order-items/:id', async function (req, res, next) {
  try {
    await OrderItems.deleteOne({ itemId: req.params.id });
    res.json({ response: 'success' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ response: 'fail' });
  }
});

// =============================
//  ACCOUNTS (Mongo version)
// =============================

// POST /accounts  → create new account
router.post('/accounts', async function (req, res, next) {
  try {
    const { accountNumber, accountName, openingBalance } = req.body;

    if (!accountNumber || !accountName) {
      return res
        .status(400)
        .json({ message: 'accountNumber and accountName are required' });
    }

    const balance = Number(openingBalance ?? 0);

    const doc = await Accounts.create({
      accountNumber,
      accountName,
      balance,
      currency: 'EUR',
    });

    res.status(201).json(doc);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'Account number already exists' });
    }
    console.error(err);
    res.status(500).json({ message: 'Error creating account' });
  }
});

// GET /accounts  → list accounts
router.get('/accounts', async function (req, res, next) {
  try {
    let limit = parseInt(req.query.limit || '50', 10);
    let offset = parseInt(req.query.offset || '0', 10);
    limit = Math.max(1, Math.min(limit, 200));

    const docs = await Accounts.find({})
      .sort({ createdAt: 1, _id: 1 })
      .skip(offset)
      .limit(limit)
      .lean();

    res.json(docs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error listing accounts' });
  }
});

// GET /accounts/by-number/:accountNumber
router.get('/accounts/by-number/:accountNumber', async function (req, res, next) {
  try {
    const acct = await Accounts.findOne({
      accountNumber: req.params.accountNumber,
    }).lean();
    if (!acct)
      return res.status(404).json({ message: 'Account number not found' });
    res.json(acct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching account' });
  }
});

// GET /accounts/:id  (Mongo ID)
router.get('/accounts/:id', async function (req, res, next) {
  try {
    const acct = await Accounts.findById(req.params.id).lean();
    if (!acct) return res.status(404).json({ message: 'Account not found' });
    res.json(acct);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error fetching account' });
  }
});

// =============================
//  ACCOUNT TRANSACTIONS
// =============================

// POST /accounts/by-number/:accountNumber/deposit
router.post(
  '/accounts/by-number/:accountNumber/deposit',
  async function (req, res, next) {
    try {
      const { amount, description } = req.body;
      const amt = Number(amount);
      if (isNaN(amt) || amt <= 0) {
        return res
          .status(400)
          .json({ message: 'Amount must be greater than zero.' });
      }

      const acct = await getAccountByNumberOr404(req.params.accountNumber);

      acct.balance = Number(acct.balance) + amt;
      await acct.save();

      const tx = await Transactions.create({
        accountId: acct._id,
        txType: 'deposit',
        amount: amt,
        description: description || null,
        senderName: 'External',
        receiverAccountId: acct._id,
        receiverAccountNumber: acct.accountNumber,
        receiverName: acct.accountName,
      });

      res.status(201).json(tx);
    } catch (err) {
      console.error(err);
      res
        .status(err.statusCode || 500)
        .json({ message: err.message || 'Deposit error' });
    }
  }
);

// POST /accounts/by-number/:accountNumber/withdraw
router.post(
  '/accounts/by-number/:accountNumber/withdraw',
  async function (req, res, next) {
    try {
      const { amount, description } = req.body;
      const amt = Number(amount);
      if (isNaN(amt) || amt <= 0) {
        return res
          .status(400)
          .json({ message: 'Amount must be greater than zero.' });
      }

      const acct = await getAccountByNumberOr404(req.params.accountNumber);
      if (acct.balance < amt) {
        return res.status(400).json({ message: 'Insufficient funds.' });
      }

      acct.balance = Number(acct.balance) - amt;
      await acct.save();

      const tx = await Transactions.create({
        accountId: acct._id,
        txType: 'withdrawal',
        amount: amt,
        description: description || null,
        senderAccountId: acct._id,
        senderAccountNumber: acct.accountNumber,
        senderName: acct.accountName,
        receiverName: 'ATM/External',
      });

      res.status(201).json(tx);
    } catch (err) {
      console.error(err);
      res
        .status(err.statusCode || 500)
        .json({ message: err.message || 'Withdraw error' });
    }
  }
);

// POST /accounts/by-number/:accountNumber/transfer
router.post(
  '/accounts/by-number/:accountNumber/transfer',
  async function (req, res, next) {
    try {
      const { toAccountNumber, amount, description } = req.body;
      const amt = Number(amount);
      if (isNaN(amt) || amt <= 0) {
        return res
          .status(400)
          .json({ message: 'Amount must be greater than zero.' });
      }

      const sender = await getAccountByNumberOr404(req.params.accountNumber);
      const receiver = await getAccountByNumberOr404(toAccountNumber);

      if (String(sender._id) === String(receiver._id)) {
        return res
          .status(400)
          .json({ message: 'Cannot transfer to the same account.' });
      }
      if (sender.balance < amt) {
        return res.status(400).json({ message: 'Insufficient funds.' });
      }

      sender.balance = Number(sender.balance) - amt;
      receiver.balance = Number(receiver.balance) + amt;
      await sender.save();
      await receiver.save();

      const outTx = await Transactions.create({
        accountId: sender._id,
        txType: 'transfer_out',
        amount: amt,
        description: description || null,
        senderAccountId: sender._id,
        senderAccountNumber: sender.accountNumber,
        senderName: sender.accountName,
        receiverAccountId: receiver._id,
        receiverAccountNumber: receiver.accountNumber,
        receiverName: receiver.accountName,
      });

      const inTx = await Transactions.create({
        accountId: receiver._id,
        txType: 'transfer_in',
        amount: amt,
        description: description || `From ${sender.accountName}`,
        senderAccountId: sender._id,
        senderAccountNumber: sender.accountNumber,
        senderName: sender.accountName,
        receiverAccountId: receiver._id,
        receiverAccountNumber: receiver.accountNumber,
        receiverName: receiver.accountName,
      });

      res.status(201).json([outTx, inTx]);
    } catch (err) {
      console.error(err);
      res
        .status(err.statusCode || 500)
        .json({ message: err.message || 'Transfer error' });
    }
  }
);

// GET /accounts/by-number/:accountNumber/transactions
router.get(
  '/accounts/by-number/:accountNumber/transactions',
  async function (req, res, next) {
    try {
      const acct = await getAccountByNumberOr404(req.params.accountNumber);
      const txs = await Transactions.find({ accountId: acct._id })
        .sort({ createdAt: -1, _id: -1 })
        .lean();
      res.json(txs);
    } catch (err) {
      console.error(err);
      res
        .status(err.statusCode || 500)
        .json({
          message: err.message || 'Error listing transactions for account',
        });
    }
  }
);

// GET /transactions  → list all transactions
router.get('/transactions', async function (req, res, next) {
  try {
    let limit = parseInt(req.query.limit || '50', 10);
    let offset = parseInt(req.query.offset || '0', 10);
    limit = Math.max(1, Math.min(limit, 200));

    const txs = await Transactions.find({})
      .sort({ createdAt: -1, _id: -1 })
      .skip(offset)
      .limit(limit)
      .lean();

    res.json(txs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Error listing all transactions' });
  }
});

module.exports = router;
