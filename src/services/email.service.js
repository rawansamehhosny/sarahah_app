import axios from 'axios';
import { transporter } from '../client/email.client.js';

// Sender address: must be a verified sender in Brevo when using the HTTP API
const FromEmail = process.env.EMAIL_FROM || process.env.SMTP_USER || 'noreply@sarahah.com';
const FromName = 'Sarahah App';

// Brevo's HTTP API is used when BREVO_API_KEY is set.
// Many free hosts (e.g. Render free) block outbound SMTP ports, so HTTP is the reliable option there.
const sendWithBrevo = async ({ to, subject, htmlContent }) => {
    const response = await axios.post(
        'https://api.brevo.com/v3/smtp/email',
        {
            sender: { name: FromName, email: FromEmail },
            to: [{ email: to }],
            subject,
            htmlContent
        },
        {
            headers: {
                'api-key': process.env.BREVO_API_KEY,
                'content-type': 'application/json',
                accept: 'application/json'
            },
            timeout: 10000
        }
    );
    console.log("Email sent successfully via Brevo:", response.data?.messageId);
    return response.data;
};

const sendWithSmtp = async ({ to, subject, htmlContent, attachments }) => {
    const info = await transporter.sendMail({
        from: `"${FromName}" <${FromEmail}>`,
        to,
        subject,
        html: htmlContent,
        attachments
    });
    console.log("Email sent successfully via SMTP:", info.messageId);
    return info;
};

// Function to send email
export const sendEmail = async ({ to, subject, htmlContent, attachments = [] }) => {
    try {
        if (process.env.BREVO_API_KEY) {
            return await sendWithBrevo({ to, subject, htmlContent });
        }
        return await sendWithSmtp({ to, subject, htmlContent, attachments });
    } catch (error) {
        // Brevo returns details in error.response.data — log them without the request headers (they contain the API key)
        console.error("Error sending email:", error.response?.data || error.message);
        throw error;
    }
};
