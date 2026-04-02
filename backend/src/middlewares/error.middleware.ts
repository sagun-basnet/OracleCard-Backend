import { Request, Response, NextFunction } from 'express';
import { AppError } from '../utils/AppError';
import { createResponse } from '../utils/response';
import { Prisma as PrismaClient } from '@prisma/client';
import { ZodError } from 'zod';
import { logger } from '../utils/logger';

export const errorHandler = (
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) => {
  logger.error('Error:', err);

  // Handle Zod validation errors
  if (err instanceof ZodError) {
    return res.status(400).json(
      createResponse(false, 'Validation error', null, {
        details: err.issues.map(e => ({
          field: e.path.join('.'),
          message: e.message
        }))
      })
    );
  }

  // Handle Prisma errors
  if (err instanceof PrismaClient.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      return res.status(409).json(
        createResponse(false, 'Resource already exists', null, {
          code: err.code,
          field: err.meta?.target
        })
      );
    }
    if (err.code === 'P2003') {
      return res.status(404).json(
        createResponse(false, `Foreign key constraint failed on the fields: ${err.meta?.constraint}`, null, {
          code: err.code,
        })
      );
    }
  }

  // Handle custom AppError
  if (err instanceof AppError) {
    return res.status(err.statusCode).json(
      createResponse(false, err.message, null, {
        code: err.status
      })
    );
  }

  // Handle all other errors
  return res.status(500).json(
    createResponse(false, 'Internal server error', null, {
      message: process.env.NODE_ENV === 'development' ? err.message : undefined,
      stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    })
  );
};
