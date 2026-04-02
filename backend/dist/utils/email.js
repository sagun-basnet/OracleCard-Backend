"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const nodemailer_1 = __importDefault(require("nodemailer"));
const logger_1 = require("./logger");
const AppError_1 = require("./AppError");
const sendEmail = async (options) => {
    const transporter = nodemailer_1.default.createTransport({
        host: process.env.EMAIL_HOST,
        port: parseInt(process.env.EMAIL_PORT || '587', 10),
        secure: process.env.EMAIL_SECURE === 'true',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS,
        },
    });
    const mailOptions = {
        from: `Your App Name <${process.env.EMAIL_USER}>`,
        to: options.email,
        subject: options.subject,
        html: options.message,
    };
    try {
        await transporter.sendMail(mailOptions);
        logger_1.logger.info(`Email sent to ${options.email} with subject: ${options.subject}`);
    }
    catch (error) {
        logger_1.logger.error(`Error sending email to ${options.email}:`, error);
        throw new AppError_1.AppError(500, 'error', 'There was an error sending the email. Please try again later.');
    }
};
exports.default = sendEmail;
//# sourceMappingURL=email.js.map