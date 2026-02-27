import nodemailer from 'nodemailer';
import dotenv from 'dotenv';

dotenv.config();

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.brevo.com',
    port: process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587,
    secure: process.env.SMTP_SECURE === 'true' || false,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

transporter.verify()
    .then(() => console.log('Mailer ready'))
    .catch((err) => console.warn('Mailer verify failed:', err.message || err));

export const sendEmail = async (mailOptions) => {
    const defaultOptions = {
        from: process.env.SENDER_EMAIL || process.env.SMTP_USER,
    };

    const options = Object.assign({}, defaultOptions, mailOptions);

    try {
        const info = await transporter.sendMail(options);
        console.log('Email sent:', info.messageId || info);
        return info;
    } catch (error) {
        console.error('Error sending email:', error);
        throw error;
    }
};

export default sendEmail;