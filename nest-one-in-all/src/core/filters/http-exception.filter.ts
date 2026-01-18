import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Prisma } from '@prisma/client';

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);

  catch(exception: any, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errors: any = null;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse() as any;
      message =
        typeof res === 'string' ? res : res.message || exception.message;
      errors = res.errors || null;
    } else if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      // 🗄️ Prisma Database Error Mapping
      switch (exception.code) {
        case 'P2002': // Unique constraint violation
          status = HttpStatus.CONFLICT;
          const target =
            (exception.meta?.target as string[])?.join(', ') || 'field';
          message = `Collision error: A record with this ${target} already exists.`;
          break;
        case 'P2025': // Record not found
          status = HttpStatus.NOT_FOUND;
          message =
            (exception.meta?.cause as string) ||
            'Resource not found or already deleted.';
          break;
        case 'P2003': // Foreign key constraint failed
          status = HttpStatus.BAD_REQUEST;
          message = `Reference error: The related record for field '${exception.meta?.field_name}' does not exist.`;
          break;
        default:
          status = HttpStatus.BAD_REQUEST;
          message = `Database Error: ${exception.code}`;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
    }

    const errorResponse = {
      success: false,
      message: message,
      status: status,
      ...(errors && { errors }),
      path: request.url,
      timestamp: new Date().toISOString(),
    };

    // 📝 Professional Logging
    this.logger.error(
      `${request.method} ${request.url} ${status} - Error: ${message}`,
      exception instanceof Error ? exception.stack : undefined,
    );

    response.status(status).json(errorResponse);
  }
}
