const nodemailer = require('nodemailer');
const logger = require('../utils/logger');

/**
 * Send Weekly Progress Email to User
 */
exports.sendWeeklyReport = async (user, progressStats) => {
    try {
        const transporter = nodemailer.createTransport({
            host: process.env.EMAIL_HOST,
            port: process.env.EMAIL_PORT,
            auth: {
                user: process.env.EMAIL_USER,
                pass: process.env.EMAIL_PASS,
            },
        });

        const mailOptions = {
            from: `"CalmLearn Pro" <${process.env.EMAIL_USER}>`,
            to: user.email,
            subject: 'Your Weekly Learning Report 📊',
            html: `
        <h1>Hello ${user.name}!</h1>
        <p>Here is your learning progress for this week:</p>
        <ul>
          <li>Study Hours: ${progressStats.studyHours || 0}</li>

          <li>Completion %: ${progressStats.completionAvg}%</li>
          <li>Current Streak: ${user.streak} days</li>
        </ul>
        <p>Keep up the great work! Your AI tutor recommends focusing on <b>${user.learningPlan.weakTopics[0] || 'your core subjects'}</b> this week.</p>
        <br/>
        <p>Best regards,<br/>The CalmLearn Pro Team</p>
      `,
        };

        await transporter.sendMail(mailOptions);
        logger.info('Weekly report sent to: %s', user.email);
    } catch (err) {
        logger.error('Nodemailer Error: %s', err.message);
    }
};
