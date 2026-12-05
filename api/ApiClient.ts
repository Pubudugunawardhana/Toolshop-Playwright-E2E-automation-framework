import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';
import { z } from 'zod';
import { env } from '../utils/env';

/**
 * Thin wrapper over Playwright's APIRequestContext for https://api.practicesoftwaretesting.com.
 * Paths are made absolute here, so the same client works in browser projects (whose baseURL is the shop)
 * and in the "api" project.
 */
export abstract class ApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected url(path: string): string {
    return `${env.apiURL}${path}`;
  }

  protected headers(token?: string): Record<string, string> {
    return { Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) };
  }

  protected get(path: string, params?: Record<string, string | number | boolean>, token?: string) {
    return this.request.get(this.url(path), { params, headers: this.headers(token) });
  }

  protected post(path: string, data: unknown, token?: string) {
    return this.request.post(this.url(path), { data, headers: this.headers(token) });
  }

  protected put(path: string, data: unknown, token?: string) {
    return this.request.put(this.url(path), { data, headers: this.headers(token) });
  }

  protected delete(path: string, token?: string) {
    return this.request.delete(this.url(path), { headers: this.headers(token) });
  }
}

/** Asserts the status (with the response body in the failure message) and returns the parsed JSON. */
export async function expectJson<T>(response: APIResponse, status = 200): Promise<T> {
  const body = await response.text();
  expect(response.status(), `${response.url()} → ${body.slice(0, 300)}`).toBe(status);
  return JSON.parse(body) as T;
}

/**
 * Asserts the status, then checks the body against its contract (see schemas.ts) and returns it typed.
 * A contract break fails with every mismatched field listed, for example "✖ Invalid input → at data[3].price".
 */
export async function expectValid<S extends z.ZodType>(
  response: APIResponse,
  schema: S,
  status = 200,
): Promise<z.infer<S>> {
  const body = await expectJson<unknown>(response, status);
  const result = schema.safeParse(body);
  if (!result.success) {
    throw new Error(`${response.url()} broke its response contract:\n${z.prettifyError(result.error)}`);
  }
  return result.data;
}
