import { createCipheriv, createDecipheriv, randomBytes } from 'node:crypto';

const VERSION = 'v1';

export class FieldEncryptor {
  constructor(private readonly key: Buffer) {
    if (key.length !== 32) throw new Error('Field encryption key must be exactly 32 bytes');
  }

  static fromBase64(value: string) {
    const key = Buffer.from(value, 'base64');
    return new FieldEncryptor(key);
  }

  encrypt(plaintext: string, context: string) {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', this.key, iv);
    cipher.setAAD(Buffer.from(context, 'utf8'));
    const ciphertext = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
    const tag = cipher.getAuthTag();
    return [VERSION, iv.toString('base64url'), tag.toString('base64url'), ciphertext.toString('base64url')].join('.');
  }

  decrypt(value: string, context: string) {
    const [version, ivValue, tagValue, ciphertextValue] = value.split('.');
    if (version !== VERSION || !ivValue || !tagValue || ciphertextValue === undefined) throw new Error('Unsupported encrypted value');
    const decipher = createDecipheriv('aes-256-gcm', this.key, Buffer.from(ivValue, 'base64url'));
    decipher.setAAD(Buffer.from(context, 'utf8'));
    decipher.setAuthTag(Buffer.from(tagValue, 'base64url'));
    return Buffer.concat([decipher.update(Buffer.from(ciphertextValue, 'base64url')), decipher.final()]).toString('utf8');
  }
}
