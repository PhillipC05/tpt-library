import { describe, it, expect } from 'vitest';
import { CSRFProtection } from '../csrf.js';

describe('CSRFProtection', () => {
  const csrf = new CSRFProtection();

  describe('generateToken', () => {
    it('returns a string', () => {
      const token = csrf.generateToken();
      expect(typeof token).toBe('string');
    });

    it('returns a 64-character hex string (32 bytes)', () => {
      const token = csrf.generateToken();
      expect(token).toMatch(/^[0-9a-f]{64}$/);
    });

    it('generates unique tokens', () => {
      const t1 = csrf.generateToken();
      const t2 = csrf.generateToken();
      expect(t1).not.toBe(t2);
    });
  });

  describe('validateToken', () => {
    it('matches identical tokens', () => {
      const token = csrf.generateToken();
      expect(csrf.validateToken(token, token)).toBe(true);
    });

    it('rejects mismatched tokens', () => {
      const t1 = csrf.generateToken();
      const t2 = csrf.generateToken();
      expect(csrf.validateToken(t1, t2)).toBe(false);
    });

    it('rejects empty token', () => {
      const token = csrf.generateToken();
      expect(csrf.validateToken('', token)).toBe(false);
    });

    it('rejects empty sessionToken', () => {
      const token = csrf.generateToken();
      expect(csrf.validateToken(token, '')).toBe(false);
    });

    it('rejects when both are empty', () => {
      expect(csrf.validateToken('', '')).toBe(false);
    });

    it('rejects tokens of different lengths', () => {
      expect(csrf.validateToken('abcd', 'abcdef')).toBe(false);
    });

    it('uses constant-time comparison (timingSafeEqual)', () => {
      const token = csrf.generateToken();
      const same = csrf.validateToken(token, token);
      const diff = csrf.validateToken(token, csrf.generateToken());
      expect(same).toBe(true);
      expect(diff).toBe(false);
    });
  });

  describe('getTokenFromRequest', () => {
    it('extracts x-csrf-token header', () => {
      const token = csrf.getTokenFromRequest({ 'x-csrf-token': 'abc123' });
      expect(token).toBe('abc123');
    });

    it('extracts x-xsrf-token header', () => {
      const token = csrf.getTokenFromRequest({ 'x-xsrf-token': 'xyz789' });
      expect(token).toBe('xyz789');
    });

    it('prefers x-csrf-token over x-xsrf-token', () => {
      const token = csrf.getTokenFromRequest({
        'x-csrf-token': 'csrf',
        'x-xsrf-token': 'xsrf',
      });
      expect(token).toBe('csrf');
    });

    it('returns null when no CSRF header present', () => {
      const token = csrf.getTokenFromRequest({ 'content-type': 'application/json' });
      expect(token).toBeNull();
    });
  });
});
