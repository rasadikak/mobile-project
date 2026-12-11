import {loginSchema, registerSchema} from '../src/features/auth/validation';

describe('Auth validation schemas', () => {
  describe('loginSchema', () => {
    it('accepts valid credentials', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: 'emilyspass',
      });
      expect(result.success).toBe(true);
    });

    it('rejects username with spaces', () => {
      const result = loginSchema.safeParse({
        username: 'emily smith',
        password: 'emilyspass',
      });
      expect(result.success).toBe(false);
    });

    it('rejects passwords shorter than 6 characters', () => {
      const result = loginSchema.safeParse({
        username: 'emilys',
        password: '123',
      });
      expect(result.success).toBe(false);
    });
  });

  describe('registerSchema', () => {
    const validPayload = {
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'ada_1843',
      email: 'ada@orbit.space',
      password: 'orbit42',
      confirmPassword: 'orbit42',
    };

    it('accepts a valid registration payload', () => {
      const result = registerSchema.safeParse(validPayload);
      expect(result.success).toBe(true);
    });

    it('rejects invalid email addresses', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        email: 'not-an-email',
      });
      expect(result.success).toBe(false);
    });

    it('requires at least one digit in password', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        password: 'orbitpass',
        confirmPassword: 'orbitpass',
      });
      expect(result.success).toBe(false);
    });

    it('rejects mismatched password confirmation', () => {
      const result = registerSchema.safeParse({
        ...validPayload,
        confirmPassword: 'orbit99',
      });
      expect(result.success).toBe(false);
      if (!result.success) {
        const paths = result.error.issues.map(issue => issue.path[0]);
        expect(paths).toContain('confirmPassword');
      }
    });
  });
});
