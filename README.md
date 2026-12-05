<div align="center">

# Practice Software Testing – Playwright E2E Automation Framework

End-to-end UI and REST API tests for the **Toolshop** demo at [practicesoftwaretesting.com](https://practicesoftwaretesting.com/): an Angular web shop backed by a Laravel REST API.

![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Allure](https://img.shields.io/badge/Allure-3-orange?logo=qameta&logoColor=white)
[![License: All rights reserved](https://img.shields.io/badge/License-All_rights_reserved-red)](LICENSE)

</div>

---

## Contents

- [Highlights](#highlights)
- [How it works](#how-it-works)
- [Test coverage](#test-coverage)
- [Quick start](#quick-start)
- [Commands](#commands)
- [Project structure](#project-structure)
- [CI/CD](#cicd)
- [Writing new tests](#writing-new-tests)
- [Debugging](#debugging)
- [License](#license)

## Highlights

|                              |                                                                                                                                                                                      |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Page Object Model**        | One class per page in `pages/`, with locators as properties and no assertions inside. Shared widgets (nav bar, product grid, filters, pagination, toasts) live in `components/`.     |
| **Typed custom fixtures**    | `test.extend()` hands each test ready-made page objects and API clients: `async ({ homePage, cartPage, productsApi }) => …`.                                                         |
| **UI + API in one suite**    | An API layer in `api/` drives the public REST API. UI tests use it for fast setup (registering customers, looking products up by name), and `tests/api/` tests the API itself.       |
| **Stable `data-test` hooks** | The shop tags its elements with `data-test`, so the config sets `testIdAttribute: 'data-test'` and locators read `getByTestId('add-to-cart')`.                                       |
| **Isolated test data**       | Every worker registers its own customer through the API, and tests that change account data get a brand-new one. Nothing touches the published demo accounts or other people's data. |
| **Fresh sign-in per test**   | The shop's tokens live only 5 minutes, so instead of a saved session each test gets a fresh token from the API, put straight into the browser's `localStorage`.                      |
| **Data-driven tests**        | Search terms, sort orders, payment methods and form errors all come from `data/testData.json`.                                                                                       |
| **Cross-browser + mobile**   | Chromium, Firefox, WebKit, plus a Pixel 7 project for `@mobile` / `@smoke` tests.                                                                                                    |
| **Allure 3 + HTML reports**  | Each test is labelled with epic, feature, story and severity, broken into `test.step` blocks, and history is kept between runs.                                                      |
| **CI/CD**                    | GitHub Actions type-checks, lints, runs everything and publishes the Allure report to GitHub Pages. No secrets needed.                                                               |

## How it works

```mermaid
flowchart LR
    A[npx playwright test] --> W[worker starts<br/>registers its own customer via API]
    W --> S{session option}
    S -->|customer / fresh-customer| T[API login → token<br/>into localStorage]
    S -->|signed-out| E[empty storage]
    T --> U[chromium · firefox · webkit · mobile-chrome]
    E --> U
    A --> API[api project<br/>no browser]
```

```mermaid
flowchart TD
    T[tests/ui/*.spec.ts] --> FX[fixtures/pageFixtures.ts<br/>pages + API clients + session]
    T --> FL[fixtures/flows.ts<br/>shared journeys]
    TA[tests/api/*.spec.ts] --> FX
    FX --> P[pages/*]
    P --> C[components/*<br/>NavBar · ProductGrid · ProductFilters · Pagination · Toast]
    FX --> API[api/*<br/>Users · Products · Catalog · Address]
    T --> D[data/testData.json]
    T --> U[utils/<br/>env · testUser · price · sorting · allure]
```

**Things worth knowing about the shop:**

- **The data resets.** The public site wipes and re-seeds its database from time to time, and every product ID changes when it does. Tests therefore look products up by name (`productsApi.findByName`), never by a hard-coded ID.
- **Asynchronous grid.** Sorting, filtering and searching reload the products from the API. The filter actions wait for that response, then for the marker the shop sets when it has re-rendered (`sorting_completed`, `filter_completed`, `search_completed`).
- **Postcode lookup.** Once country, postcode and house number are filled in, the address forms look the address up and overwrite street, city and state. The order API only accepts that suggested address, so the checkout flow enters those three fields, asks `GET /postcode-lookup` what to expect, and checks the form filled exactly that in.
- **Account lockout.** Three wrong passwords lock an account for good. The lockout test uses its own throwaway customer.
- **No video.** After the cart empties, the shop re-renders in a loop. With video recording on, closing such a page can hang past the test timeout. Traces, which include a screenshot film strip, are kept for failed tests instead.

## Test coverage

33 UI test cases and 10 API test cases. Data-driven tests expand into one test per scenario: 54 UI tests per desktop browser, 5 on mobile and 12 API tests, so 179 per full run.

| ID   | Scenario                                                           | Feature           | Tags         |
| ---- | ------------------------------------------------------------------ | ----------------- | ------------ |
| TC01 | Main nav links (Home, Contact, Sign in) open their pages           | Navigation        |              |
| TC02 | Categories menu opens the category page (2 categories)             | Navigation        |              |
| TC03 | Phone menu opens and navigates                                     | Navigation        | @mobile-only |
| TC04 | Switching the language translates the menu                         | Navigation        |              |
| TC05 | Home page lists products with name and price                       | Product catalogue | @smoke       |
| TC06 | Search shows only matching products (3 terms)                      | Product catalogue |              |
| TC07 | Search with no matches shows the empty message                     | Product catalogue |              |
| TC08 | Sorting by name and price, both ways (4 scenarios)                 | Product catalogue |              |
| TC09 | Category filter matches the API                                    | Product catalogue |              |
| TC10 | Brand filter matches the API                                       | Product catalogue |              |
| TC11 | Pagination shows the second page                                   | Product catalogue |              |
| TC12 | Product page shows name, price and description                     | Product details   |              |
| TC13 | Quantity buttons go up and down, not below 1                       | Product details   |              |
| TC14 | Add to cart shows a toast and updates the badge                    | Product details   | @smoke       |
| TC15 | Out-of-stock product can't be added                                | Product details   |              |
| TC16 | Cart line totals and order total                                   | Shopping cart     |              |
| TC17 | Changing a quantity recalculates                                   | Shopping cart     |              |
| TC18 | Removing the last item empties the cart                            | Shopping cart     |              |
| TC19 | **Signed-in checkout end to end → invoice number**                 | Checkout          | @smoke       |
| TC20 | Each payment method is accepted (5 methods)                        | Checkout          |              |
| TC21 | Address autofill, missing state, invalid card are handled          | Checkout          |              |
| TC22 | **New customer registers and signs in**                            | Authentication    | @smoke       |
| TC23 | Registration validation (4 field + 2 server scenarios)             | Authentication    |              |
| TC24 | Sign-in errors (3 scenarios)                                       | Authentication    |              |
| TC25 | Wrong passwords are refused, then the account locks                | Authentication    |              |
| TC26 | Published demo customer can sign in (skipped if someone locked it) | Authentication    |              |
| TC27 | Account pages need sign-in (4 pages)                               | Authentication    |              |
| TC28 | Sign out                                                           | Authentication    |              |
| TC29 | Add a favorite, then remove it                                     | My account        |              |
| TC30 | Profile changes are saved                                          | My account        |              |
| TC31 | A placed order shows in the invoices                               | My account        |              |
| TC32 | Contact message sent                                               | Contact           |              |
| TC33 | Contact validation (3 scenarios)                                   | Contact           |              |

| ID    | Scenario                                                       | Feature      | Tags   |
| ----- | -------------------------------------------------------------- | ------------ | ------ |
| API01 | `GET /products` is paginated, with the expected shape          | Products API | @smoke |
| API02 | `GET /products/search` returns only matches (3 terms)          | Products API |        |
| API03 | `GET /products/{id}`, and 404 for an unknown id                | Products API |        |
| API04 | Sorting by price                                               | Products API |        |
| API05 | Register a customer, then 409 for the same email               | Users API    |        |
| API06 | Login returns a bearer JWT that opens `/users/me`              | Users API    | @smoke |
| API07 | Wrong password → 401; `/users/me` without a token → 401        | Users API    |        |
| API08 | `GET /brands`                                                  | Catalog API  |        |
| API09 | `GET /categories/tree` nests sub-categories under their parent | Catalog API  |        |
| API10 | Filtering products by category                                 | Catalog API  |        |

## Quick start

**Requirements:** Node.js 22.18 or newer (the Allure 3 CLI needs it).

```bash
npm install
npx playwright install
npm run test:chromium
```

No configuration is needed: the shop is public. To point the suite at another Toolshop, for example a local Docker copy of [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing), copy `.env.example` to `.env` and change `BASE_URL` and `API_URL`.

## Commands

| Command                                                  | What it does                                   |
| -------------------------------------------------------- | ---------------------------------------------- |
| `npm test`                                               | Everything: all browsers, mobile and the API   |
| `npm run test:chromium` / `test:firefox` / `test:webkit` | One browser                                    |
| `npm run test:mobile`                                    | Pixel 7: `@mobile` and `@smoke` tests          |
| `npm run test:api`                                       | REST API tests only (no browser)               |
| `npm run test:ui`                                        | All browser projects, no API project           |
| `npm run test:smoke`                                     | `@smoke` tests on Chromium plus the API smoke  |
| `npm run test:headed` / `test:open` / `test:debug`       | Watch, explore (UI mode) or step through tests |
| `npm run report`                                         | Open the Playwright HTML report                |
| `npm run test:allure` then `npm run allure:open`         | Run with Allure and open the report            |
| `npm run typecheck` / `npm run lint` / `npm run format`  | Code quality                                   |

## Project structure

```
├── .github/workflows/playwright.yml   CI: typecheck/lint → tests → Allure on GitHub Pages
├── api/                               REST API clients (one per area) + response types
│   ├── ApiClient.ts                   Base class + expectJson() status/body helper
│   ├── UsersApi.ts · ProductsApi.ts · CatalogApi.ts · AddressApi.ts
├── components/                        Widgets used by several pages
│   ├── NavBar.ts · Toast.ts · Pagination.ts
│   ├── ProductGrid.ts                 The product cards
│   └── ProductFilters.ts              Sort, search, category and brand filters (wait for the grid)
├── data/testData.json                 Scenarios and expected values for data-driven tests
├── fixtures/
│   ├── pageFixtures.ts                test.extend: page objects, API clients, session + customers
│   └── flows.ts                       Shared journeys: addProductToCart, checkoutToPayment, payAndPlaceOrder…
├── pages/                             Page objects (BasePage, ProductListPage + one per page)
├── tests/
│   ├── ui/*.spec.ts                   navigation, products, product-details, cart, checkout,
│   │                                  auth, account, contact
│   └── api/*.api.spec.ts              products, users, catalog
├── utils/                             env, test customers, price, sorting, postcode lookup, allure labels
├── playwright.config.ts               Projects and reporters
└── allurerc.mjs                       Allure 3 report settings
```

## CI/CD

```mermaid
flowchart LR
    A[push / PR] --> B[npm ci + browsers]
    B --> C[typecheck + lint]
    C --> D[playwright test<br/>all browsers + mobile + API]
    D --> E[Allure report + history cache]
    E --> F[GitHub Pages]
    D --> G[HTML report artifact]
```

<details>
<summary><b>One-time setup for the repository</b></summary>

**Settings → Pages:** set the source to **GitHub Actions**. No secrets are needed.

</details>

## Writing new tests

1. Add locators and actions to the page object, or create a new one in `pages/` and register it in `fixtures/pageFixtures.ts`. Prefer `getByTestId(...)`.
2. Put scenarios in `data/testData.json` and loop over them in the spec.
3. Start each test with `labelTest({ feature, story, severity })` and wrap actions in `test.step(...)`.
4. Choose the session with `test.use({ session: 'customer' | 'fresh-customer' | 'signed-out' })`. Use `'fresh-customer'` if the test changes account data.
5. Look products up by name through `productsApi`, never by ID: IDs change whenever the public site resets.
6. Never use the published demo accounts for anything that changes data or could lock them.

## Debugging

- Screenshots and traces are kept for failed tests in `test-results/`.
- Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`. It includes the network calls to the API.
- Step through a test with `npm run test:debug -- tests/ui/checkout.spec.ts`.
- If many tests fail at once, check whether [practicesoftwaretesting.com](https://practicesoftwaretesting.com/) is up, or in the middle of a reset.

## License

All rights reserved. This code may not be copied, modified or distributed without written permission. See [LICENSE](LICENSE).
