import { ApiClient, expectValid } from './ApiClient';
import { LoginResponseSchema, UserProfileSchema } from './schemas';
import type { UserProfile } from './types';
import type { Customer } from '../utils/testUser';

/** /users endpoints. */
export class UsersApi extends ApiClient {
  register(customer: Customer) {
    return this.post('/users/register', customer);
  }

  login(email: string, password: string) {
    return this.post('/users/login', { email, password });
  }

  me(token?: string) {
    return this.get('/users/me', undefined, token);
  }

  /** Registers the customer and fails the test straight away if the API refuses. */
  async registerOrFail(customer: Customer): Promise<UserProfile> {
    return expectValid(await this.register(customer), UserProfileSchema, 201);
  }

  /** A fresh JWT for the customer. Tokens are short-lived (5 minutes), so get one per test. */
  async token(email: string, password: string): Promise<string> {
    const body = await expectValid(await this.login(email, password), LoginResponseSchema);
    return body.access_token;
  }
}
