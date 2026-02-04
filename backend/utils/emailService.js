const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
    }
});

const sendEmail = async (to, subject, text) => {
    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
        console.log(`[Email Simulated] To: ${to}, Subject: ${subject}`);
        return { simulated: true };
    }

    try {
        const result = await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to,
            subject,
            text
        });
        return result;
    } catch (error) {
        console.error('Email sending failed:', error.message);
        return { error: error.message };
    }
};

const sendVerificationCodeEmail = async (toEmail, code) => {
    return sendEmail(toEmail, 'Verification Code', `Your verification code: ${code}`);
};

const sendBoardInviteEmail = async (toEmail, inviterEmail, boardName) => {
    return sendEmail(toEmail, 'Board Invitation', `${inviterEmail} invited you to join board "${boardName}"`);
};

module.exports = {
    sendEmail,
    sendVerificationCodeEmail,
    sendBoardInviteEmail
};
