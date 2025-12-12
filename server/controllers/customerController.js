const Customer = require('../models/Customer');

// Get all customers for the logged-in user
exports.getCustomers = async (req, res, next) => {
  try {
    const customers = await Customer.find({ owner: req.user.id }).sort({ createdAt: -1 });
    res.json(customers);
  } catch (err) {
    next(err);
  }
};

// Create a new customer
exports.createCustomer = async (req, res, next) => {
  try {
    const { name, email, phone, company, notes } = req.body;
    if (!name) return res.status(400).json({ message: 'Name required' });

    const customer = new Customer({ name, email, phone, company, notes, owner: req.user.id });
    await customer.save();
    res.status(201).json(customer);
  } catch (err) {
    next(err);
  }
};

// Update a customer
exports.updateCustomer = async (req, res, next) => {
  try {
    const c = await Customer.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Customer not found' });
    if (c.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    c.name = req.body.name ?? c.name;
    c.email = req.body.email ?? c.email;
    c.phone = req.body.phone ?? c.phone;
    c.company = req.body.company ?? c.company;
    c.notes = req.body.notes ?? c.notes;

    await c.save();
    res.json(c);
  } catch (err) {
    next(err);
  }
};

// Delete a customer
exports.deleteCustomer = async (req, res, next) => {
  try {
    const c = await Customer.findById(req.params.id);
    if (!c) return res.status(404).json({ message: 'Customer not found' });
    if (c.owner.toString() !== req.user.id) return res.status(403).json({ message: 'Not authorized' });

    await c.deleteOne();
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    next(err);
  }
};
