const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const User = require('../models/User');

router.get('/', auth, async (req, res) => {
  try {
    const currentUser = await User.findById(req.user.id);
    if (!currentUser) return res.status(404).json({ message: 'User not found' });

    const matches = await User.find({
      _id: { $ne: currentUser._id },
      skillsHave: { $in: currentUser.skillsWant },
      skillsWant: { $in: currentUser.skillsHave }
    }).select('-password');

    res.json(matches);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
