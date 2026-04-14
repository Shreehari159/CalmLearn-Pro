const cron = require('node-cron');
const User = require('../models/User');
const Progress = require('../models/Progress');
const logger = require('../utils/logger');

/**
 * Initialize cron jobs for revision reminders
 */
exports.init = (io) => {
    // Run every day at 9:00 AM
    cron.schedule('0 9 * * *', async () => {
        logger.info('Running Daily Revision Reminder Cron');

        try {
            const users = await User.find();

            for (const user of users) {
                const progress = await Progress.find({ user: user._id });

                // Simple logic: if a user hasn't studied for 3 days, send a reminder
                const lastStudyDate = progress.reduce((latest, p) => p.lastActivity > latest ? p.lastActivity : latest, new Date(0));
                const diffDays = Math.ceil((new Date() - lastStudyDate) / (1000 * 60 * 60 * 24));

                if (diffDays === 3 || diffDays === 7 || diffDays === 30) {
                    io.to(user._id.toString()).emit('notification', {
                        title: 'Revision Reminder',
                        message: `It's been ${diffDays} days since your last study session. Time to revise your skills!`,
                        type: 'revision'
                    });
                }
            }
        } catch (err) {
            logger.error('Revision Cron Error: %s', err.message);
        }
    });
};
