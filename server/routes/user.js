const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get current user info
router.get('/profile', async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password').populate('favorites');
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add product to favorites
router.post('/favorites', async (req, res) => {
  try {
    const { productId } = req.body;
    const user = await User.findById(req.userId);
    if (!user.favorites.includes(productId)) {
      user.favorites.push(productId);
      await user.save();
    }
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Remove product from favorites
router.delete('/favorites/:productId', async (req, res) => {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.userId);
    user.favorites = user.favorites.filter(fav => fav.toString() !== productId);
    await user.save();
    res.json(user.favorites);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
