import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from '@nestjs/common';

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    const isHttp = exception instanceof HttpException;
    const status = isHttp ? exception.getStatus() : HttpStatus.INTERNAL_SERVER_ERROR;

    const payload = isHttp ? exception.getResponse() : { message: 'Internal server error' };

    const message =
      typeof payload === 'string'
        ? payload
        : (payload as any).message ?? 'Error';

    // Loguj 500
    if (status >= 500) {
      Logger.error(
        `${request.method} ${request.originalUrl} -> ${status} ${JSON.stringify(message)}`,
        (exception as any)?.stack,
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
