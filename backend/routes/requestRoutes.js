const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Request = require('../models/Request');
const User = require('../models/User');

router.post('/', auth, async (req, res) => {
  try {
    const { receiverId } = req.body;
    if (req.user.id === receiverId) {
      return res.status(400).json({ message: 'Cannot send request to yourself' });
    }

    let existingRequest = await Request.findOne({
      $or: [
        { sender: req.user.id, receiver: receiverId },
        { sender: receiverId, receiver: req.user.id }
      ]
    });

    if (existingRequest) {
      return res.status(400).json({ message: 'A connection between these users already exists or is pending' });
    }

    const newRequest = new Request({
      sender: req.user.id,
      receiver: receiverId
    });

    await newRequest.save();
    res.json(newRequest);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/incoming', auth, async (req, res) => {
  try {
    const requests = await Request.find({ receiver: req.user.id })
      .populate('sender', 'name email skillsHave bio')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.get('/sent', auth, async (req, res) => {
  try {
    const requests = await Request.find({ sender: req.user.id })
      .populate('receiver', 'name email skillsWant bio')
      .sort({ createdAt: -1 });
    res.json(requests);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

router.put('/:id/status', auth, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['accepted', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status' });
    }

    let request = await Request.findById(req.params.id).populate('sender', 'name email skillsHave').populate('receiver', 'name email skillsHave');
    if (!request) return res.status(404).json({ message: 'Request not found' });
    
    // receiver must match
    if (request.receiver._id.toString() !== req.user.id) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    request.status = status;
    await request.save();

    if (status === 'accepted') {
      const { sendMatchAcceptedEmail } = require('../utils/emailService');
      sendMatchAcceptedEmail(request.sender, request.receiver);
      sendMatchAcceptedEmail(request.receiver, request.sender);
    }

    res.json(request);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
