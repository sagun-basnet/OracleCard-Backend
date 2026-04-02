import cors from 'cors';
import dotenv from 'dotenv';
import express, { NextFunction, Request, Response } from 'express';
import path from 'path';
import apiRoutes from './routes/api.routes';
import { errorHandler } from './middlewares/error.middleware';
import { createResponse } from './utils/response';
import { logger } from './utils/logger';

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, '../public')));
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Request logging
app.use((req: Request, res: Response, next: NextFunction) => {
    const start = Date.now();
    res.on('finish', () => {
        const duration = Date.now() - start;
        logger.response(req.method, req.originalUrl, res.statusCode, duration);
    });
    logger.request(req.method, req.originalUrl, req.ip);
    next();
});

// Health check endpoint
app.get('/health', (_req: Request, res: Response) => {
    res.status(200).json({
        timestamp: new Date().toISOString(),
        message: 'API is healthy!',
        status: 'success',
    });
});


// API routes
app.use('/api/v1', apiRoutes);

// 404 handler
app.use((_req: Request, res: Response) => {
    res.status(404).json(createResponse(false, 'Route not found'));
});

// Global error handler
app.use(errorHandler);


app.listen(PORT, () => {
    logger.info(`Server is running on http://localhost:${PORT}`);
});
