const logger = require('../utils/logger');

module.exports = (io) => {
    io.on('connection', (socket) => {
        logger.info('New client connected: %s', socket.id);

        socket.on('join_user', (userId) => {
            socket.join(userId);
            logger.info(`User ${userId} joined their notification room.`);
        });

        socket.on('join_community', () => {
            socket.join('community_room');
            logger.info(`Socket ${socket.id} joined community room.`);
        });

        socket.on('disconnect', () => {
            logger.info('Client disconnected: %s', socket.id);
        });
    });
};
