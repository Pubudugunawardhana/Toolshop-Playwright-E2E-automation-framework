# Security Policy

This repository is a test automation framework. It holds Playwright tests, page objects and API clients. It is
not a deployed application and it stores no user data.

## Supported versions

| Version | Supported |
| ------- | --------- |
| 1.x     | ✅        |
| < 1.0   | ❌        |

Fixes go into the latest release on `master`.

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Report it privately through GitHub instead:

1. Open the [Security tab](https://github.com/Pubudugunawardhana/Toolshop-Playwright-E2E-automation-framework/security) of this repository.
2. Click **Report a vulnerability**.
3. Describe the problem, the affected files and the steps to reproduce it.

You can expect a first reply within **7 days**. If the report is confirmed, a fix will be released and you will be
credited in the release notes, unless you prefer not to be.

## What is in scope

- Secrets or credentials committed to this repository
- Weaknesses in the GitHub Actions workflow, such as token permissions or untrusted input reaching a shell
- Vulnerable dependencies used by the framework
- Test code that could harm the system under test or leak data

## What is out of scope

The application under test, the [Toolshop](https://practicesoftwaretesting.com), is not part of this repository.
It is a deliberately imperfect practice site. Report issues in the shop itself to its maintainers at
[testsmith-io/practice-software-testing](https://github.com/testsmith-io/practice-software-testing).

## How this framework handles security

- **No secrets.** The suite needs no passwords, tokens or API keys. Every run registers its own throwaway
  customers through the API. `.env` is ignored by git; `.env.example` holds only public defaults.
- **Demo accounts stay untouched.** The published demo customer is used only to check that it can sign in, never
  for anything that changes data or could lock it.
- **Short-lived tokens.** Sessions use API-issued JWTs that expire after 5 minutes. Nothing is saved to disk.
- **CI never touches the public site.** The workflow runs a pinned copy of the Toolshop in Docker, with the
  token limited to reading the code, publishing the report to Pages and commenting on pull requests.
- **Security tests.** The suite checks that protected endpoints refuse missing, malformed and tampered tokens
  (API16), that one customer can't open another customer's invoice (API17), and that three wrong passwords lock
  an account.
