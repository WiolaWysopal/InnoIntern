import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    const isHttp = exception instanceof HttpException;

    const status = isHttp
      ? exception.getStatus()
      : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = isHttp
      ? exception.getResponse()
      : { message: 'Internal server error' };

    let message = 'Error';

    if (typeof payload === 'string') {
      message = payload;
    } else if (
      typeof payload === 'object' &&
      payload !== null &&
      'message' in payload
    ) {
      const maybeMessage = (payload as { message?: unknown }).message;
      if (typeof maybeMessage === 'string') {
        message = maybeMessage;
      }
    }

    if (status >= 500) {
      const stack = exception instanceof Error ? exception.stack : undefined;

      Logger.error(
        `${request.method} ${request.originalUrl} -> ${status} ${JSON.stringify(
          message
        )}`,
        stack
      );
    }

    response.status(status).json({
      statusCode: status,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
      message,
    });
  }
}
