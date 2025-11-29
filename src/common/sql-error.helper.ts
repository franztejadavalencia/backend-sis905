import { UnauthorizedException } from '@nestjs/common';

export function throwSqlUnauthorized(error: any, contextMessage: string) {
  console.error(contextMessage, error);

  throw new UnauthorizedException({
    message: contextMessage,
    sqlMessage: error.originalError?.message ?? error.message,
    code: error.code,
    number: error.originalError?.number,
  });
}
