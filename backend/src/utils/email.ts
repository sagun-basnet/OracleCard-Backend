import nodemailer from 'nodemailer';
import { logger } from './logger';
import { AppError } from './AppError';

interface EmailOptions {
  email: string;
  subject: string;
  message: string;
}

const sendEmail = async (options: EmailOptions) => {
  // 1) Create a transporter
  const transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587', 10),
    secure: process.env.EMAIL_SECURE === 'true', // Use 'true' for 465, 'false' for other ports
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });

  // 2) Define the email options
  const mailOptions = {
    from: `Your App Name <${process.env.EMAIL_USER}>`,
    to: options.email,
    subject: options.subject,
    html: options.message,
  };

  // 3) Actually send the email
  try {
    await transporter.sendMail(mailOptions);
    logger.info(`Email sent to ${options.email} with subject: ${options.subject}`);
  } catch (error) {
    logger.error(`Error sending email to ${options.email}:`, error);
    throw new AppError(500, 'error', 'There was an error sending the email. Please try again later.');
  }
};

export default sendEmail;
