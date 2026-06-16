// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();

// Enable CORS so your Netlify frontend can connect safely
app.use(cors({ origin: "*" }));

app.get('/', (req, res) => {
    res.send('Signaling backend is up and running!');
});

const server = http.createServer(app);

const io = new Server(server, {
    cors: {
        origin: "*", // Allows connections from localhost and your Netlify domain
        methods: ["GET", "POST"]
    }
});

// Real-time WebRTC Signaling Logic
io.on('connection', (socket) => {
    console.log(`👤 User connected: ${socket.id}`);

    // Join room
    socket.on('join_room', (roomCode) => {
        socket.join(roomCode);
        socket.to(roomCode).emit('new_peer', { peerId: socket.id });
    });

    // Relay WebRTC Handshakes
    socket.on('webrtc_offer', ({ targetId, offer }) => {
        io.to(targetId).emit('webrtc_offer', { senderId: socket.id, offer });
    });

    socket.on('webrtc_answer', ({ targetId, answer }) => {
        io.to(targetId).emit('webrtc_answer', { senderId: socket.id, answer });
    });

    socket.on('ice_candidate', ({ targetId, candidate }) => {
        io.to(targetId).emit('ice_candidate', { senderId: socket.id, candidate });
    });

    socket.on('disconnect', () => {
        console.log(`👤 User disconnected: ${socket.id}`);
    });
});

// Use the port assigned by the hosting environment, or default to 3000 locally
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`🚀 Server listening on port ${PORT}`);
});