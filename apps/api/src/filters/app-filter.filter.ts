
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { WsException } from "@nestjs/websockets";
import { AppError } from "../classes/app.error.js";

interface NormalizedError {
  httpStatus: number;
  message: string | string[];
  code?: string;
}

@Catch()
export class AppErrorFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppErrorFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost) {
    const error = this.normalize(exception);
    const contextType = host.getType<string>();

    if (error.httpStatus >= 500) {
      this.logger.error(
        `[${contextType}] ${error.message}`,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(
        `[${contextType}] ${error.httpStatus} - ${error.message}`,
      );
    }

    switch (contextType) {
      case "http":
        this.handleHttp(host, error);
        break;
      case "ws":
        this.handleWs(host, error);
        break;
    }
  }

  private handleHttp(host: ArgumentsHost, error: NormalizedError) {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    httpAdapter.reply(
      ctx.getResponse(),
      {
        statusCode: error.httpStatus,
        message: error.message,
        ...(error.code && { code: error.code }),
      },
      error.httpStatus,
    );
  }

  private handleWs(host: ArgumentsHost, error: NormalizedError) {
    const client = host.switchToWs().getClient();
    client.emit("exception", {
      status: error.httpStatus,
      message: error.message,
      ...(error.code && { code: error.code }),
    });
  }

  private normalize(exception: unknown): NormalizedError {
    if (exception instanceof AppError) {
      return {
        httpStatus: exception.httpStatus,
        message: exception.message,
        code: exception.code,
      };
    }

    if (exception instanceof HttpException) {
      const res = exception.getResponse();
      const message =
        typeof res === "string"
          ? res
          : ((res as { message?: string | string[] }).message ??
            exception.message);

      return {
        httpStatus: exception.getStatus(),
        message,
      };
    }

    if (exception instanceof WsException) {
      const err = exception.getError();
      return {
        httpStatus: HttpStatus.BAD_REQUEST,
        message:
          typeof err === "string"
            ? err
            : ((err as { message?: string }).message ?? "WebSocket error"),
      };
    }

    return {
      httpStatus: HttpStatus.INTERNAL_SERVER_ERROR,
      message: "Internal server error",
    };
  }
}
