const dotenv = require('dotenv');
dotenv.config();

const http = require('http');
const app = require('./src/app');
const connectDB = require('./src/config/db');
const logger = require('./src/utils/logger');
const socketio = require('socket.io');

// Connect to database
connectDB();

const server = http.createServer(app);
const io = socketio(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

// Attach Socket.IO to app for use in controllers
app.set('io', io);

// Socket.IO event handler
require('./src/sockets/index')(io);


// Initialize Cron Jobs
require('./src/cron/revision.cron').init(io);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
    logger.info(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
}).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
        logger.error(`Port ${PORT} is already in use. Please terminate existing processes or use a different port.`);
        process.exit(1);
    } else {
        logger.error('Server error: %s', err.message);
    }
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (err, promise) => {
    logger.error('Unhandled Rejection: %s', err.message);
});
