import { describe, it, expect } from 'vitest';
import {
  hashPassword,
  verifyPassword,
  generateTotpSecret,
  generateTotpCode,
  verifyTotpCode,
  buildTotpUri
} from '../services/authCrypto.js';

describe('Authentication Crypto (Password Hashing & TOTP 2FA)', () => {
  it('hashes and verifies passwords with scrypt', () => {
    const hash = hashPassword('Password123!');
    expect(verifyPassword('Password123!', hash)).toBe(true);
    expect(verifyPassword('WrongPassword', hash)).toBe(false);
  });

  it('generates valid TOTP secrets, URIs and verifies 6-digit codes', () => {
    const secret = generateTotpSecret();
    expect(secret.length).toBeGreaterThanOrEqual(16);

    const uri = buildTotpUri('alex.tan@example.org', 'DT Competency Platform', secret);
    expect(uri).toContain('otpauth://totp/');
    expect(uri).toContain(secret);

    const nowMs = Date.now();
    const step = Math.floor(nowMs / 1000 / 30);
    const code = generateTotpCode(secret, step);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTotpCode(secret, code, nowMs)).toBe(true);
    expect(verifyTotpCode(secret, '000000', nowMs) && code !== '000000').toBe(false);
  });
});
