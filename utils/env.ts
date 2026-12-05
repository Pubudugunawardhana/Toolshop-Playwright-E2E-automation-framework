import path from 'path';
import dotenv from 'dotenv';

const ROOT = path.resolve(__dirname, '..');
dotenv.config({ path: path.join(ROOT, '.env'), quiet: true });

/**
 * Everything has a working default: the site under test is public and the demo accounts are published on its
 * own home page, so a .env file is optional. Use one to point the suite at another Toolshop instance
 * (for example a local Docker copy of https://github.com/testsmith-io/practice-software-testing).
 */
export const env = {
  baseURL: process.env.BASE_URL || 'https://practicesoftwaretesting.com',
  apiURL: process.env.API_URL || 'https://api.practicesoftwaretesting.com',
  demoCustomer: {
    email: process.env.DEMO_CUSTOMER_EMAIL || 'customer@practicesoftwaretesting.com',
    password: process.env.DEMO_CUSTOMER_PASSWORD || 'welcome01',
  },
};
