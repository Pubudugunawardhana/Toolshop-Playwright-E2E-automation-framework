import { ApiClient, expectValid } from './ApiClient';
import { SuggestedAddressSchema } from './schemas';
import type { SuggestedAddress } from './types';
import type { Address } from '../utils/testUser';

/** /postcode-lookup: the address suggestion the shop's address forms fill in automatically. */
export class AddressApi extends ApiClient {
  lookup(country: string, postcode: string, houseNumber: string) {
    return this.get('/postcode-lookup', { country, postcode, house_number: houseNumber });
  }

  /**
   * What the address forms will fill in for this country, postcode and house number.
   * The answer is the same every time for the same input, so tests can expect it.
   */
  async suggestionFor(address: Address): Promise<SuggestedAddress> {
    return expectValid(
      await this.lookup(address.country, address.postal_code, address.house_number ?? '1'),
      SuggestedAddressSchema,
    );
  }
}
