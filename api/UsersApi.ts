import { ApiClient, expectJson } from './ApiClient';
import type { LoginResponse, UserProfile } from './types';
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
    return expectJson<UserProfile>(await this.register(customer), 201);
  }

  /** A fresh JWT for the customer. Tokens are short-lived (5 minutes), so get one per test. */
  async token(email: string, password: string): Promise<string> {
    const body = await expectJson<LoginResponse>(await this.login(email, password));
    return body.access_token;
  }
}
