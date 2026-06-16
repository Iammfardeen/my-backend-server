// server.js - Deploy this to Render
const express = require('express');
const app = express();
const http = require('http').createServer(app);
const io = require('socket.io')(http, {
  cors: { origin: "*" } // Allows your Netlify app to connect securely
});

io.on('connection', (socket) => {
  // When someone types the 6-digit code
  socket.on('join_room', (roomCode) => {
    socket.join(roomCode);
    // Tell everyone else in that room a new player arrived
    socket.to(roomCode).emit('new_peer', { peerId: socket.id });
  });

  // Relay WebRTC handshake data between players
  socket.on('webrtc_offer', ({ targetId, offer }) => {
    socket.to(targetId).emit('webrtc_offer', { senderId: socket.id, offer });
  });

  socket.on('webrtc_answer', ({ targetId, answer }) => {
    socket.to(targetId).emit('webrtc_answer', { senderId: socket.id, answer });
  });
});

http.listen(process.env.PORT || 3000, () => console.log('Ludo Engine Online!'));
