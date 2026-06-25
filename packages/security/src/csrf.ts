import { randomBytes, timingSafeEqual } from 'crypto';

export class CSRFProtection {
  generateToken(): string {
    return randomBytes(32).toString('hex');
  }

  validateToken(token: string, sessionToken: string): boolean {
    if (!token || !sessionToken) {
      return false;
    }

    const tokenBuffer = Buffer.from(token, 'hex');
    const sessionBuffer = Buffer.from(sessionToken, 'hex');

    if (tokenBuffer.length !== sessionBuffer.length) {
      return false;
    }

    return timingSafeEqual(tokenBuffer, sessionBuffer);
  }

  getTokenFromRequest(headers: Record<string, string>): string | null {
    const csrfHeader = headers['x-csrf-token'] || headers['x-xsrf-token'];
    return csrfHeader || null;
  }
}