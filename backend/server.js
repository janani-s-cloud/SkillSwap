require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const matchRoutes = require('./routes/matchRoutes');
const requestRoutes = require('./routes/requestRoutes');
const messageRoutes = require('./routes/messageRoutes');

const app = express();
const http = require('http');
const server = http.createServer(app);
const { Server } = require("socket.io");
const io = new Server(server, {
  cors: {
    origin: "*", // allow frontend access
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Socket.io connection handling
io.on("connection", (socket) => {
  // Join personal room based on userId
  socket.on("setup", (userData) => {
    if (userData && userData._id) {
       socket.join(userData._id);
       socket.emit("connected");
    }
  });

  socket.on("new message", (newMessageRecieved) => {
    var receiverId = newMessageRecieved.receiverId;
    if (!receiverId) return;

    socket.in(receiverId).emit("message recieved", newMessageRecieved);
  });

  socket.on("disconnect", () => {
     // Optional cleanup
  });
});


// Note: To run locally, ensure your MONGODB_URI points to a valid DB.
mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('Connected to MongoDB Atlas'))
  .catch((err) => console.error('MongoDB connection error:', err));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/matches', matchRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (req, res) => {
  res.send('SkillSwap API is running');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
