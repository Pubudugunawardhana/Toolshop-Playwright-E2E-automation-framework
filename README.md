<div align="center">

# 🛠️ Toolshop · Playwright E2E Automation Framework

**End-to-end UI and REST API test automation for the [Practice Software Testing](https://practicesoftwaretesting.com/) Toolshop:<br/>an Angular web shop backed by a Laravel REST API.**

[![Playwright E2E Tests](https://github.com/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework/actions/workflows/playwright.yml)
[![Allure Report](https://img.shields.io/badge/Allure_Report-live-FF7E3E?logo=qameta&logoColor=white)](https://pubudugunawardhana.github.io/Toolshop-Playwright-E2E-automation-framework/)
[![Latest release](https://img.shields.io/github/v/release/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework?logo=github&label=release)](https://github.com/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework/releases/latest)

![Playwright](https://img.shields.io/badge/Playwright-1.65-2EAD33?logo=playwright&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178C6?logo=typescript&logoColor=white)
![Node.js](https://img.shields.io/badge/Node.js-%E2%89%A522.18-5FA04E?logo=nodedotjs&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-10-4B32C3?logo=eslint&logoColor=white)
![Prettier](https://img.shields.io/badge/Prettier-3-F7B93E?logo=prettier&logoColor=black)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

[**📊 Live report**](https://pubudugunawardhana.github.io/Toolshop-Playwright-E2E-automation-framework/) ·
[**🚀 Quick start**](#-quick-start) ·
[**🧪 Coverage**](#-test-coverage) ·
[**🏗️ Architecture**](#️-architecture) ·
[**⚙️ CI/CD**](#️-cicd)

</div>

---

## 📈 At a glance

<div align="center">

|       🧪 Test cases       |    ▶️ Tests per run     |                      🌐 Projects                      |   🔐 Secrets needed   |
| :-----------------------: | :---------------------: | :---------------------------------------------------: | :-------------------: |
| **53**<br/>36 UI · 17 API | **201**<br/>data-driven | **5**<br/>Chromium · Firefox · WebKit · Pixel 7 · API | **0**<br/>public shop |

</div>

## ✨ Features

- **🧱 Page Object Model:** one class per page in `pages/`, with locators as properties and no assertions inside. Shared widgets (nav bar, product grid, filters, pagination, toasts) live in `components/`.
- **🧩 Typed custom fixtures:** `test.extend()` hands each test ready-made page objects and API clients, for example `async ({ homePage, cartPage, productsApi }) => …`.
- **🔀 UI + API in one suite:** the API layer in `api/` drives the public REST API. UI tests use it for fast setup (registering customers, looking products up by name), and `tests/api/` tests the API itself.
- **🎯 Stable `data-test` locators:** the config sets `testIdAttribute: 'data-test'`, so locators read `getByTestId('add-to-cart')`.
- **🧼 Isolated test data:** every worker registers its own customer through the API, and tests that change account data get a brand-new one. The suite never changes the published demo accounts or anyone else's data.
- **🔑 Fresh sign-in per test:** the shop's tokens expire after 5 minutes, so each test gets a new token from the API, written straight into the browser's `localStorage`.
- **📜 API contract testing:** every API response, in the API tests and in the setup calls UI tests make, is checked against a [zod](https://zod.dev/) schema in `api/schemas.ts`. A missing field or a wrong type fails with the exact path, for example `→ at data[3].price`. The TypeScript types are inferred from the same schemas.
- **♿ Accessibility testing:** [axe-core](https://github.com/dequelabs/axe-core) scans 11 pages against WCAG 2.1 AA. The site's existing issues are listed, with reasons, in a known-issues baseline. Any new serious or critical issue fails the test, and the full axe report is attached to every test.
- **🔐 API security checks:** protected endpoints refuse missing, malformed and tampered tokens, and one customer can't open another customer's invoice.
- **📋 Data-driven:** search terms, sort orders, payment methods and form errors all come from `data/testData.json`.
- **📱 Cross-browser + mobile:** Chromium, Firefox and WebKit, plus a Pixel 7 project for `@mobile` and `@smoke` tests.
- **📊 Allure 3 reporting:** each test is labelled with epic, feature, story and severity, broken into `test.step` blocks, and history is kept between runs.
- **🤖 CI/CD:** GitHub Actions type-checks, lints, runs every project, writes a test summary to the run page (and to pull requests), and publishes the Allure report to GitHub Pages.

## 🧰 Tech stack

| Area              | Tools                                                                                                                                             |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test runner       | [Playwright Test](https://playwright.dev/) (UI + `APIRequestContext`)                                                                             |
| Language          | TypeScript 6 (strict)                                                                                                                             |
| API contracts     | [zod](https://zod.dev/) 4 schemas                                                                                                                 |
| Accessibility     | [@axe-core/playwright](https://github.com/dequelabs/axe-core-npm) (WCAG 2.1 AA)                                                                   |
| Reporting         | Allure 3 · Playwright HTML report · traces and screenshots · GitHub job summary                                                                   |
| Code quality      | ESLint 10 + `eslint-plugin-playwright` · Prettier · `tsc --noEmit`                                                                                |
| CI/CD             | GitHub Actions → GitHub Pages                                                                                                                     |
| System under test | [practicesoftwaretesting.com](https://practicesoftwaretesting.com/) · [api.practicesoftwaretesting.com](https://api.practicesoftwaretesting.com/) |

## 🚀 Quick start

> **Requires** Node.js 22.18 or newer (the Allure 3 CLI needs it).

```bash
# 1. Clone
git clone https://github.com/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework.git
cd Toolshop-Playwright-E2E-automation-framework

# 2. Install dependencies and browsers
npm install
npx playwright install

# 3. Run
npm run test:smoke       # quick check: @smoke on Chromium + API
npm run test:chromium    # the full UI suite on one browser
npm test                 # everything (179 tests, about 9 min)
```

No configuration is needed because the shop is public. To point the suite at another Toolshop, for example a local Docker copy of [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing), copy `.env.example` to `.env` and change `BASE_URL` and `API_URL`.

## ⌨️ Commands

| Command                                                  | What it does                                   |
| -------------------------------------------------------- | ---------------------------------------------- |
| `npm test`                                               | Everything: all browsers, mobile and the API   |
| `npm run test:chromium` / `test:firefox` / `test:webkit` | One browser                                    |
| `npm run test:mobile`                                    | Pixel 7: `@mobile` and `@smoke` tests          |
| `npm run test:api`                                       | REST API tests only (no browser)               |
| `npm run test:ui`                                        | All browser projects, no API project           |
| `npm run test:smoke`                                     | `@smoke` tests on Chromium plus the API smoke  |
| `npm run test:a11y`                                      | Accessibility scans (`@a11y`, Chromium)        |
| `npm run test:headed` / `test:open` / `test:debug`       | Watch, explore (UI mode) or step through tests |
| `npm run report`                                         | Open the Playwright HTML report                |
| `npm run test:allure` → `npm run allure:open`            | Run with Allure and open the report            |
| `npm run typecheck` / `npm run lint` / `npm run format`  | Code quality                                   |

## 🏗️ Architecture

```mermaid
flowchart TD
    T[tests/ui/*.spec.ts] --> FX[fixtures/pageFixtures.ts<br/>pages + API clients + session]
    T --> FL[fixtures/flows.ts<br/>shared journeys + assertions]
    TA[tests/api/*.api.spec.ts] --> FX
    FX --> P[pages/*<br/>BasePage → ProductListPage → …]
    P --> C[components/*<br/>NavBar · ProductGrid · ProductFilters · Pagination · Toast]
    FX --> API[api/*<br/>Users · Products · Catalog · Address · Carts · Favorites · Invoices]
    API --> SC[api/schemas.ts<br/>zod response contracts]
    T --> D[data/testData.json]
    T --> U[utils/<br/>env · testUser · price · sorting · allure · a11y]
```

**How a test gets its session**

```mermaid
flowchart LR
    A[npx playwright test] --> W[worker starts<br/>registers its own customer via API]
    W --> S{session option}
    S -->|customer / fresh-customer| T[API login → JWT<br/>into localStorage]
    S -->|signed-out| E[empty storage]
    T --> U[chromium · firefox · webkit · mobile-chrome]
    E --> U
    A --> API[api project<br/>no browser]
```

<details>
<summary><b>📁 Project structure</b></summary>

```
├── .github/workflows/playwright.yml   CI: Toolshop in Docker → typecheck/lint → tests → summary → Allure on Pages
├── api/                               REST API clients (one per area)
│   ├── ApiClient.ts                   Base class + expectValid() status + schema check
│   ├── schemas.ts                     zod response contracts (types.ts infers the types from them)
│   └── Users · Products · Catalog · Address · Carts · Favorites · Invoices (…Api.ts)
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
│   │                                  auth, account, contact, accessibility
│   └── api/*.api.spec.ts              products, users, catalog, carts, favorites, invoices, security
├── scripts/ci-summary.mjs             Playwright JSON report → Markdown job summary / PR comment
├── utils/                             env, test customers, price, sorting, postcode lookup, allure labels,
│                                      a11y (axe scan + known-issues baseline)
├── playwright.config.ts               Projects and reporters
└── allurerc.mjs                       Allure 3 report settings
```

</details>

## 🧪 Test coverage

**36 UI test cases** and **17 API test cases**. Data-driven tests expand into one test per scenario: 54 UI tests per desktop browser, plus 11 accessibility scans on Chromium, 5 on mobile and 23 API tests, so **201 per full run**.

<details open>
<summary><b>🖥️ UI tests (TC01–TC36)</b></summary>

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
| TC34 | Public pages pass the WCAG 2.1 AA scan (6 pages)                   | Accessibility     | @a11y        |
| TC35 | Account pages pass the WCAG 2.1 AA scan (4 pages)                  | Accessibility     | @a11y        |
| TC36 | Cart with a product passes the WCAG 2.1 AA scan                    | Accessibility     | @a11y        |

</details>

<details open>
<summary><b>🔌 API tests (API01–API17)</b></summary>

Every response is also checked against its zod contract in `api/schemas.ts`.

| ID    | Scenario                                                       | Feature       | Tags   |
| ----- | -------------------------------------------------------------- | ------------- | ------ |
| API01 | `GET /products` is paginated, with the expected shape          | Products API  | @smoke |
| API02 | `GET /products/search` returns only matches (3 terms)          | Products API  |        |
| API03 | `GET /products/{id}`, and 404 for an unknown id                | Products API  |        |
| API04 | Sorting by price                                               | Products API  |        |
| API05 | Register a customer, then 409 for the same email               | Users API     |        |
| API06 | Login returns a bearer JWT that opens `/users/me`              | Users API     | @smoke |
| API07 | Wrong password → 401; `/users/me` without a token → 401        | Users API     |        |
| API08 | `GET /brands`                                                  | Catalog API   |        |
| API09 | `GET /categories/tree` nests sub-categories under their parent | Catalog API   |        |
| API10 | Filtering products by category                                 | Catalog API   |        |
| API11 | Create a cart, add a product, read it back                     | Carts API     |        |
| API12 | Change a quantity, remove the product, delete the cart → 404   | Carts API     |        |
| API13 | Cart refuses an unknown product and quantities 0 / 100 (422)   | Carts API     |        |
| API14 | Add a favorite, see it listed, remove it                       | Favorites API |        |
| API15 | **Place an order → invoice in the list, total = sum of lines** | Invoices API  |        |
| API16 | Protected endpoints refuse no / malformed / tampered tokens    | API security  |        |
| API17 | A customer can't open another customer's invoice               | API security  |        |

</details>

## 🧠 Things worth knowing about the shop

These behaviours, found by probing the live site, shaped the framework's design:

| Behaviour                | How the suite handles it                                                                                                                                                                                                            |
| ------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **🔄 The data resets**   | The public site re-seeds its database from time to time and every ID changes. Tests look products up by name (`productsApi.findByName`), never by a hard-coded ID.                                                                  |
| **⏳ Asynchronous grid** | Sorting, filtering and searching reload products from the API. Filter actions wait for that response, then for the shop's `sorting_completed` / `filter_completed` / `search_completed` marker.                                     |
| **📮 Postcode lookup**   | The address form looks up the postcode and overwrites street, city and state, and the order API only accepts that address. The checkout flow asks `GET /postcode-lookup` what to expect and checks the form filled exactly that in. |
| **🔒 Account lockout**   | Three wrong passwords lock an account for good. The lockout test uses its own throwaway customer.                                                                                                                                   |
| **🎥 No video**          | After the cart empties, the shop re-renders in a loop, and with video on, closing the page can hang. Traces (with a screenshot film strip) are kept for failed tests instead.                                                       |

## ⚙️ CI/CD

Every push and pull request to `main` / `master` runs the full pipeline.

```mermaid
flowchart LR
    A[push / PR] --> T[🐳 Toolshop in Docker<br/>API + UI + MariaDB, seeded]
    A --> B[npm ci + browsers]
    T --> C[typecheck + lint]
    B --> C
    C --> D[playwright test<br/>all browsers + mobile + API]
    D --> E[Allure report + history cache]
    E --> F[🌐 GitHub Pages]
    D --> G[📦 HTML report artifact]
```

- **CI tests its own copy of the Toolshop.** The public site sits behind a Cloudflare bot check that GitHub-hosted runners don't pass, so the workflow starts the open-source [testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing) app in Docker (pinned to one commit) and points `BASE_URL` / `API_URL` at it. Locally, the suite runs against the public site by default.
- **Test summary:** each run writes a table of totals, a row per project, and the failed and flaky tests (with their first error line) to the run's summary page. On pull requests the same summary is posted as one comment, updated on every run. Failures also show as annotations.
- **Run it by hand** from the **Actions** tab (_Run workflow_). You can pick one Playwright project and a `grep` pattern (for example `TC26|TC28`) to rerun only a few tests. Filtered runs don't publish to GitHub Pages.
- Runs one at a time, with 2 workers and 2 retries. No secrets are needed.
- The latest Allure report is published at **[pubudugunawardhana.github.io/Toolshop-Playwright-E2E-automation-framework](https://pubudugunawardhana.github.io/Toolshop-Playwright-E2E-automation-framework/)**.

## ✍️ Writing new tests

1. Add locators and actions to a page object, or create a new one in `pages/` and register it in `fixtures/pageFixtures.ts`. Prefer `getByTestId(...)`.
2. Put scenarios in `data/testData.json` and loop over them in the spec.
3. Start each test with `labelTest({ feature, story, severity })` and wrap actions in `test.step(...)`.
4. Pick the session with `test.use({ session: 'customer' | 'fresh-customer' | 'signed-out' })`. Use `'fresh-customer'` when the test changes account data.
5. Look products up by name through `productsApi`, never by ID.
6. For API calls, read responses with `expectValid(response, Schema, status)` from `api/ApiClient.ts`. Add a schema to `api/schemas.ts` for any new endpoint, and infer its type in `api/types.ts`.
7. For a new page, add it to `tests/ui/accessibility.spec.ts`. Add an issue to `a11yKnownIssues` in `data/testData.json` only if it is in the site's own markup and can't be fixed here, and give the reason.
8. Continue the ID numbering (`TC37`, `API18`, …) and add the test to the coverage tables above.

> [!WARNING]
> Never use the published demo accounts for anything that changes data or could lock them.

## 🐞 Debugging

- Screenshots and traces of failed tests are saved in `test-results/`.
- Open a trace with `npx playwright show-trace test-results/<test>/trace.zip`. It includes the network calls to the API.
- Step through a test with `npm run test:debug -- tests/ui/checkout.spec.ts`, or explore in UI mode with `npm run test:open`.
- If many tests fail at once, check whether [practicesoftwaretesting.com](https://practicesoftwaretesting.com/) is up or in the middle of a reset.

## 👤 Author

**Pubudu Gunawardhana** · [@Pubudugunawardhana](https://github.com/Pubudugunawardhana)

If this project helped you, consider giving it a ⭐.

## 🔐 Security

Found a security problem in this framework? Please report it privately, as described in [SECURITY.md](SECURITY.md), instead of opening a public issue.

## 📄 License

Released under the [MIT License](LICENSE). You are free to use, copy, modify and share this code, as long as the copyright notice and license text are kept.
