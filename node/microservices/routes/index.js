let express = require('express');
let router = express.Router();

let Mongoose = require('mongoose').Mongoose;
let Schema = require('mongoose').Schema;

let oldMong = new Mongoose();
oldMong.connect('mongodb://127.0.0.1:27017/db');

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
    name: String,      // copy from catalog for easy display
    price: Number,
    quantity: Number,
  },
  { _id: false }
);


// USER PROFILE SCHEMA
let userSchema = new Schema(
  {
    userId: String,       // we will generate this on the front-end
    name: String,
    email: String,
    avatar: String,       // image URL
    bio: String,
    orders: [userOrderSchema],

  },
  { collection: 'users' }
);


let Users = oldMong.model('users', userSchema);
let OrderItems = oldMong.model('orderItems', orderItemSchema);

// Admin server page
router.get('/', async function (req, res, next) {
  res.render('index');
});

//
// CRUD for USERS using correct HTTP verbs
//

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

// READ ONE (GET /users/:id) – optional but handy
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

// ORDER ITEM CATALOG (ADMIN) 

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

module.exports = router;
