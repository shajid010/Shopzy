const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const Product = require('../models/Product');

// Helper function to calculate total with quantity discounts
function calculateDiscountedTotal(products) {
  let total = 0;
  for (const item of products) {
    const price = item.product.price;
    const qty = item.qty;
    let discountedPrice = price;
    if (qty >= 5) {
      discountedPrice = price * 0.9; // 10% discount if qty >= 5
    }
    total += discountedPrice * qty;
  }
  return total;
}

// Place an order
router.post('/', async (req, res) => {
  try {
    const { products } = req.body;
    // Populate product details from IDs
    for (let i = 0; i < products.length; i++) {
      const prod = await Product.findById(products[i].product);
      if (!prod) return res.status(404).json({ message: `Product not found with ID ${products[i].product}` });
      products[i].product = prod;
    }
    const total = calculateDiscountedTotal(products);

    // Create and save order
    const order = new Order({
      user: req.userId,
      products: products.map(p => ({ product: p.product._id, qty: p.qty })),
      total
    });
    await order.save();

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get user's past orders
router.get('/', async (req, res) => {
  try {
    const orders = await Order.find({ user: req.userId }).populate('products.product').sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
