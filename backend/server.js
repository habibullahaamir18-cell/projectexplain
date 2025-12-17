const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const http = require('http');
const { Server } = require('socket.io');
const connectDB = require('./config/db');
const { notFound, errorHandler } = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const healthRoutes = require('./routes/healthRoutes');
const chatRoutes = require('./routes/chatRoutes');
const medicationRoutes = require('./routes/medicationRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const Message = require('./models/Message');

const path = require('path');
dotenv.config({ path: path.join(__dirname, '../.env') });
dotenv.config({ path: path.join(__dirname, 'meditrack.env') }); // Load overrides

connectDB();

const app = express();
const server = http.createServer(app);


const io = new Server(server, {
    cors: {
        origin: '*', // Allow all origins for simplicity
        methods: ['GET', 'POST', 'PUT', 'DELETE'],
    },
});

if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads'))); // Serve uploaded files

app.use(cors({
    origin: '*',
    credentials: true
}));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/health', healthRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/medications', medicationRoutes);
app.use('/api/upload', uploadRoutes);

// Socket.io connection
// Online users tracking
let onlineUsers = new Map(); // userId -> socketId (or Set of userIds if only status needed)
// Better to use Set of userIds for simple status, or Map to track socket count per user.
// Let's use a simple Set for now:
// Actually, we need to know WHEN to remove. If user opens 2 tabs, they are still online until ALL disconnect.
// So: Map<userId, Set<socketId>>
const userSockets = new Map();

io.on('connection', (socket) => {
    console.log('User connected:', socket.id);

    socket.on('join_chat', (userId) => {
        socket.join(userId);
        console.log(`User ${userId} joined their room. Rooms:`, socket.rooms);

        // Track Online
        if (!userSockets.has(userId)) {
            userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);

        // Broadcast online users
        io.emit('get_online_users', Array.from(userSockets.keys()));

        // Store userId on socket for disconnect handling
        socket.userId = userId;
    });



    socket.on('send_message', async (data) => {
        const { sender, receiver, content } = data;

        try {
            const newMessage = await Message.create({
                sender,
                receiver,
                content
            });

            console.log(`Message saved. Sending from ${sender} to ${receiver}`);

            // Emit to receiver and sender (to acknowledge and update UI immediately if needed)
            io.to(receiver).emit('receive_message', newMessage);
            io.to(sender).emit('message_sent', newMessage);

            console.log(`Message emitted to ${receiver} and ${sender}`);

        } catch (error) {
            console.error('Error saving message:', error);
        }
    });

    socket.on('edit_message', async (data) => {
        const { messageId, newContent } = data;
        try {
            const updatedMessage = await Message.findByIdAndUpdate(messageId, { content: newContent, isEdited: true }, { new: true });
            if (updatedMessage) {
                io.to(updatedMessage.receiver.toString()).emit('message_updated', updatedMessage);
                io.to(updatedMessage.sender.toString()).emit('message_updated', updatedMessage);
            }
        } catch (error) {
            console.error('Error editing message', error);
        }
    });

    socket.on('delete_message', async (messageId) => {
        try {
            const deletedMessage = await Message.findByIdAndDelete(messageId);
            if (deletedMessage) {
                io.to(deletedMessage.receiver.toString()).emit('message_deleted', messageId);
                io.to(deletedMessage.sender.toString()).emit('message_deleted', messageId);
            }
        } catch (error) {
            console.error('Error deleting message', error);
        }
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
        const userId = socket.userId;
        if (userId && userSockets.has(userId)) {
            const sockets = userSockets.get(userId);
            sockets.delete(socket.id);
            if (sockets.size === 0) {
                userSockets.delete(userId);
            }
            io.emit('get_online_users', Array.from(userSockets.keys()));
        }
    });
});



// Error Handling
app.use(notFound);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});
