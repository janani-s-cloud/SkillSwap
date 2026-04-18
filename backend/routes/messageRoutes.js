const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Message = require('../models/Message');
const Request = require('../models/Request');

// Get messages between current user and specified user
router.get('/:userId', auth, async (req, res) => {
  try {
    const { userId } = req.params;
    
    // Optional check: verify if they have an accepted request
    const hasAccess = await Request.findOne({
      status: 'accepted',
      $or: [
        { sender: req.user.id, receiver: userId },
        { sender: userId, receiver: req.user.id }
      ]
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'You can only message users you have accepted connections with.' });
    }

    const messages = await Message.find({
      $or: [
        { senderId: req.user.id, receiverId: userId },
        { senderId: userId, receiverId: req.user.id }
      ]
    }).sort({ createdAt: 1 });

    res.json(messages);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// Send a new message
router.post('/', auth, async (req, res) => {
  try {
    const { receiverId, message } = req.body;

    const hasAccess = await Request.findOne({
      status: 'accepted',
      $or: [
        { sender: req.user.id, receiver: receiverId },
        { sender: receiverId, receiver: req.user.id }
      ]
    });

    if (!hasAccess) {
      return res.status(403).json({ message: 'You can only message users you have accepted connections with.' });
    }

    const newMessage = new Message({
      senderId: req.user.id,
      receiverId,
      message
    });

    await newMessage.save();

    res.json(newMessage);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
