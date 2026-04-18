const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

// Get user profile
router.get('/profile', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Update user profile
router.put('/profile', auth, async (req, res) => {
  try {
    const { name, skillsHave, skillsWant, bio } = req.body;
    let updateFields = {};
    if (name) updateFields.name = name;
    if (skillsHave) updateFields.skillsHave = Array.isArray(skillsHave) ? skillsHave : [skillsHave];
    if (skillsWant) updateFields.skillsWant = Array.isArray(skillsWant) ? skillsWant : [skillsWant];
    if (bio !== undefined) updateFields.bio = bio;

    let user = await User.findByIdAndUpdate(req.user.id, { $set: updateFields }, { new: true }).select('-password');
    res.json(user);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Search users
router.get('/search', auth, async (req, res) => {
  try {
    const { skill } = req.query;
    let query = { _id: { $ne: req.user.id } }; 
    if (skill) {
      query.$or = [
        { skillsHave: { $regex: skill, $options: 'i' } },
        { name: { $regex: skill, $options: 'i' } }
      ];
    }
    const users = await User.find(query).select('-password').limit(20);
    res.json(users);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
