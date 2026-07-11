import { describe, expect, it } from 'vitest';
import { FieldEncryptor } from '../src/security/field-encryption.js';

describe('field encryption', () => {
  const encryptor = new FieldEncryptor(Buffer.alloc(32, 7));
  it('round trips without exposing plaintext', () => { const value = encryptor.encrypt('private reflection', 'user:journal:1'); expect(value).not.toContain('private reflection'); expect(encryptor.decrypt(value, 'user:journal:1')).toBe('private reflection'); });
  it('binds ciphertext to its ownership context', () => { const value = encryptor.encrypt('private reflection', 'user-a:journal:1'); expect(() => encryptor.decrypt(value, 'user-b:journal:1')).toThrow(); });
  it('uses a unique nonce', () => expect(encryptor.encrypt('same', 'context')).not.toBe(encryptor.encrypt('same', 'context')));
});
