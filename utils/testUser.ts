export type Address = {
  street: string;
  house_number?: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
};

/** A Toolshop customer, in the shape POST /users/register expects. */
export type Customer = {
  first_name: string;
  last_name: string;
  dob: string;
  phone: string;
  email: string;
  password: string;
  address: Address;
};

/** A unique email per call, so parallel workers and repeated runs never collide. */
export function uniqueEmail(prefix = 'customer'): string {
  const stamp = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
  return `${prefix}.${stamp}@pst-e2e.test`;
}

/**
 * A fresh customer that passes the site's validation: over 18, and a strong password
 * (the API rejects common or weak ones with "Password can not include invalid characters").
 */
export function newCustomer(prefix = 'customer'): Customer {
  return {
    first_name: 'Test',
    last_name: 'Customer',
    dob: '1990-05-15',
    phone: '0712345678',
    email: uniqueEmail(prefix),
    password: 'Pst#2026Secure!x',
    address: {
      street: 'Beach Road',
      house_number: '34',
      city: 'Mirissa',
      state: 'Southern',
      country: 'LK',
      postal_code: '81740',
    },
  };
}

export function fullName(customer: Pick<Customer, 'first_name' | 'last_name'>): string {
  return `${customer.first_name} ${customer.last_name}`;
}
