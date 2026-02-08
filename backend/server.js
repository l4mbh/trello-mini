const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const morgan = require('morgan');
const cors = require('cors');
const dotenv = require('dotenv');
const jwt = require('jsonwebtoken');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

app.use(morgan('dev'));
app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
    res.send('API is running...');
});

const authRoutes = require('./routes/authRoutes');
const boardRoutes = require('./routes/boardRoutes');
const createNotificationRoutes = require('./routes/notificationRoutes');
const createInvitationRoutes = require('./routes/invitationRoutes');
const createCardRoutes = require('./routes/cardRoutes');
const createTaskRoutes = require('./routes/taskRoutes');
const userRoutes = require('./routes/userRoutes');
const githubRoutes = require('./routes/githubRoutes');

app.use('/auth', authRoutes);
app.use('/boards', boardRoutes);
app.use('/boards', createInvitationRoutes(io));
app.use('/notifications', createNotificationRoutes(io));
app.use('/users', userRoutes);
app.use('/api/github', githubRoutes);
app.use('/', createCardRoutes(io));
app.use('/', createTaskRoutes(io));

io.on('connection', (socket) => {
    console.log('New client connected', socket.id);

    socket.on('authenticate', (token) => {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const userId = decoded.id;

            socket.join(`user_${userId}`);
            socket.userId = userId;

            console.log(`User ${userId} joined room user_${userId}`);
            socket.emit('authenticated', { success: true, userId });
        } catch (error) {
            console.error('Socket authentication failed:', error.message);
            socket.emit('authenticated', { success: false, error: 'Invalid token' });
        }
    });

    socket.on('logout', () => {
        if (socket.userId) {
            socket.leave(`user_${socket.userId}`);
            console.log(`User ${socket.userId} left room`);
        }
    });

    socket.on('disconnect', () => {
        console.log('Client disconnected', socket.id);
    });
});

app.set('io', io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

module.exports = { app, io };
