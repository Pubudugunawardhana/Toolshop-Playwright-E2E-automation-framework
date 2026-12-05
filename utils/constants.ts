import type { StorageState } from '../api/types';

/** localStorage key that holds the signed-in customer's JWT. */
export const AUTH_TOKEN_KEY = 'auth-token';

/** For specs that must start signed out. */
export const SIGNED_OUT: StorageState = { cookies: [], origins: [] };

/** Invoice numbers look like INV-2026000020. */
export const INVOICE_NUMBER = /INV-\d+/;

/** Prices are shown as "$14.15". */
export const PRICE_FORMAT = /^\$\d+\.\d{2}$/;
