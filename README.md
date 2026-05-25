# 🎭 Playwright Ultimate Enterprise Framework

> **Production-grade, enterprise-scale test automation framework** built with Playwright + TypeScript — covering E2E, API, BDD, Visual Regression, Accessibility, Performance, Security, and Network Interception.

[![CI](https://img.shields.io/github/actions/workflow/status/RohitGit0808/playwright-ultimate-enterprise/ci.yml?label=CI&style=flat&logo=github)](https://github.com/RohitGit0808/playwright-ultimate-enterprise/actions)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.4-blue?logo=typescript)](https://typescriptlang.org)
[![Playwright](https://img.shields.io/badge/Playwright-1.48-green?logo=playwright)](https://playwright.dev)
[![Allure](https://img.shields.io/badge/Reports-Allure-orange)](https://allurereport.org)
[![BDD](https://img.shields.io/badge/BDD-Cucumber.js-brightgreen?logo=cucumber)](https://cucumber.io)
[![Docker](https://img.shields.io/badge/Docker-Ready-blue?logo=docker)](https://docker.com)
[![Kubernetes](https://img.shields.io/badge/Kubernetes-Manifests-326CE5?logo=kubernetes)](https://kubernetes.io)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

---

## 📋 Table of Contents

- [Architecture Overview](#-architecture-overview)
- [Technology Stack](#-technology-stack)
- [Project Structure](#-project-structure)
- [Test Types & Coverage](#-test-types--coverage)
- [Quick Start](#-quick-start)
- [Running Tests](#-running-tests)
- [BDD with Cucumber](#-bdd-with-cucumber)
- [CI/CD Pipelines](#-cicd-pipelines)
- [Docker & Kubernetes](#-docker--kubernetes)
- [Reporting](#-reporting)
- [Design Patterns](#-design-patterns)

---

## 🏗 Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                PLAYWRIGHT ULTIMATE ENTERPRISE                    │
├─────────────────┬───────────────────┬───────────────────────────┤
│   TEST LAYERS   │   INFRASTRUCTURE  │   QUALITY GATES           │
├─────────────────┼───────────────────┼───────────────────────────┤
│ E2E (UI)        │ GitHub Actions    │ ESLint (strict)           │
│ API Testing     │ Docker + Compose  │ TypeScript strict mode    │
│ BDD/Cucumber    │ Kubernetes Jobs   │ Prettier formatting       │
│ Visual Regression│ 4-Shard Parallel │ Husky pre-commit hooks    │
│ Accessibility   │ Allure + HTML     │ Type coverage             │
│ Performance     │ Custom Dashboard  │                           │
│ Security        │ Slack Webhooks    │                           │
│ Network Mocking │ Makefile (40 cmds)│                           │
└─────────────────┴───────────────────┴───────────────────────────┘
```

---

## 🛠 Technology Stack

| Category | Technology | Purpose |
|---|---|---|
| **Core** | Playwright 1.48 + TypeScript 5.4 | Test engine + type safety |
| **BDD** | Cucumber.js 10 + Gherkin | Business-readable scenarios |
| **Accessibility** | @axe-core/playwright | WCAG 2.1 AA compliance |
| **Test Data** | @faker-js/faker | Dynamic, realistic data |
| **Logging** | Winston | Structured, leveled logging |
| **Reporting** | Allure 3 + Custom HTML Dashboard | Rich, interactive reports |
| **Linting** | ESLint + playwright plugin | Playwright-specific rules |
| **Formatting** | Prettier | Consistent code style |
| **Git Hooks** | Husky + lint-staged | Pre-commit quality gates |
| **Containerization** | Docker multi-stage + Compose | Isolated execution |
| **Orchestration** | Kubernetes Jobs | Scalable cloud execution |
| **CI/CD** | GitHub Actions (5 workflows) | Automated pipelines |

---

## 📁 Project Structure

```
playwright-ultimate-enterprise/
│
├── .github/workflows/          # 5 CI/CD pipelines
│   ├── ci.yml                  # Main: 4-shard parallel, lint, merge reports
│   ├── nightly.yml             # Nightly: full regression + Slack notifications
│   ├── pr-validation.yml       # PR: smoke gates + inline PR comments
│   └── deploy-reports.yml      # Deploy Allure to GitHub Pages
│
├── src/
│   ├── api/                    # Type-safe API clients (BaseApiClient pattern)
│   │   ├── base-api.client.ts  # Abstract base with GET/POST/PUT/PATCH/DELETE
│   │   ├── posts.api.client.ts # JSONPlaceholder posts endpoints
│   │   └── users.api.client.ts # JSONPlaceholder users endpoints
│   ├── components/             # Reusable page components
│   │   └── header.component.ts # Header navigation component
│   ├── config/                 # Centralized configuration
│   │   ├── constants.ts        # URLs, users, budgets, HTTP status codes
│   │   └── environments.ts     # Multi-environment config strategy
│   ├── data/
│   │   ├── factories/          # Builder pattern data factories (Faker-powered)
│   │   └── fixtures/           # Static JSON test fixtures
│   ├── fixtures/               # Custom Playwright fixtures (POM injection)
│   ├── pages/                  # Page Object Model
│   │   ├── base.page.ts        # Abstract base with common actions
│   │   ├── login.page.ts
│   │   ├── inventory.page.ts
│   │   ├── cart.page.ts
│   │   └── checkout.page.ts
│   ├── reporters/
│   │   └── custom-html.reporter.ts  # Custom dark-theme dashboard reporter
│   ├── types/                  # Shared TypeScript interfaces
│   └── utils/
│       ├── assertions.ts       # Custom assertion helpers + budget checks
│       ├── helpers.ts          # Page utilities, retry logic, masking
│       ├── logger.ts           # Winston logger with file + console transport
│       ├── network.utils.ts    # Route interception, mocking, throttling
│       ├── performance.utils.ts # CWV collection, timing helpers
│       └── accessibility.utils.ts # axe-core scanner + report generator
│
├── tests/
│   ├── e2e/                    # End-to-end UI tests (auth/cart/checkout/inventory)
│   ├── api/                    # REST API CRUD + contract tests
│   ├── hybrid/                 # API + UI cross-layer validation
│   ├── network/                # Route interception + network mocking
│   ├── visual/                 # Pixel-perfect screenshot regression
│   ├── accessibility/          # WCAG 2.1 AA scans across all pages
│   ├── performance/            # Core Web Vitals + load budget tests
│   ├── security/               # XSS, SQLi, auth bypass, mixed content
│   └── setup/                  # Global setup/teardown + auth state
│
├── cucumber/
│   ├── features/               # Gherkin feature files
│   ├── step-definitions/       # TypeScript step implementations
│   └── support/                # World (Playwright context) + hooks
│
├── docker/                     # Multi-stage Dockerfile + Compose (dev + CI)
├── k8s/                        # Kubernetes Job manifests for cloud execution
├── Makefile                    # 40+ developer commands
└── playwright.config.ts        # 9 browser projects, sharding, reporters
```

---

## 🧪 Test Types & Coverage

### E2E Tests (UI Layer)
| Suite | Tests | Tags |
|---|---|---|
| Authentication | Login success/failure, locked users, validation | `@smoke @critical @security` |
| Inventory | Sort (4 options), add/remove items, navigation | `@smoke @regression` |
| Cart | Add/remove, persistence, price validation | `@smoke @regression` |
| Checkout | Full flow, validation errors, tax calculation | `@smoke @critical @regression` |

### API Tests (REST Layer)
| Suite | Coverage | Tags |
|---|---|---|
| Posts API | GET/POST/PUT/PATCH/DELETE + contract validation | `@api @regression` |
| Users API | Data integrity, email format, unique IDs, todos | `@api @regression` |

### Specialized Tests
| Type | What's Tested |
|---|---|
| **Visual Regression** | 8 snapshot tests across all pages + mobile viewport |
| **Accessibility** | WCAG 2.1 AA on all pages, keyboard nav, alt text, labels |
| **Performance** | Page load budgets, LCP/CLS/TTFB, action timings |
| **Security** | XSS injection, SQL injection, auth bypass, mixed content |
| **Network** | API mocking, request capture, delay simulation, header injection |
| **Hybrid** | API health check before UI flows, price consistency |
| **BDD/Cucumber** | 12+ Gherkin scenarios (login + checkout flows) |

---

## 🚀 Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/your-username/playwright-ultimate-enterprise.git
cd playwright-ultimate-enterprise

# 2. Install dependencies & browsers
make setup

# 3. Copy environment config
cp .env.example .env.dev

# 4. Run smoke tests to verify everything works
make test-smoke

# 5. Open the HTML report
make report-html
```

---

## 🏃 Running Tests

### By Test Type
```bash
make test              # All tests (all browsers)
make test-smoke        # @smoke tests only
make test-regression   # @regression tests
make test-critical     # @critical path tests
make test-api          # API tests only
make test-e2e          # E2E UI tests only
make test-visual       # Visual regression (update baselines)
make test-visual-check # Visual regression (compare to baselines)
make test-a11y         # Accessibility tests (WCAG 2.1 AA)
make test-perf         # Performance + Core Web Vitals
make test-security     # Security checks (XSS, SQLi, etc.)
make test-hybrid       # API + UI hybrid tests
make test-network      # Network interception tests
```

### By Browser
```bash
make test-chrome       # Chrome only
make test-firefox      # Firefox only
make test-webkit       # Safari/WebKit only
make test-mobile       # Pixel 7 + iPhone 14 Pro
make test-all-browsers # Smoke tests × all browsers
```

### Advanced
```bash
make test-headed       # Visible browser (debugging)
make test-debug        # Step debugger
make test-ui           # Playwright UI Mode (interactive)
make codegen           # Record new tests interactively
make test-shard SHARD=1 TOTAL_SHARDS=4  # Run shard 1 of 4
make test-parallel WORKERS=8            # 8 parallel workers
```

---

## 🥒 BDD with Cucumber

Feature files use Gherkin and run via Cucumber.js with Playwright as the browser engine.

```gherkin
Feature: User Authentication — Login
  @critical
  Scenario: Successful login with standard user
    Given the user is on the login page
    When the user enters username "standard_user" and password "secret_sauce"
    Then the user should be redirected to the inventory page

  Scenario Outline: Login with multiple user types
    When the user enters username "<username>" and password "<password>"
    Then the user should see "<result>"
    Examples:
      | username      | password     | result    |
      | standard_user | secret_sauce | inventory |
```

```bash
make cucumber              # All Cucumber scenarios
make cucumber-smoke        # @smoke scenarios only
make cucumber-regression   # @regression scenarios
```

---

## ⚙️ CI/CD Pipelines

| Workflow | Trigger | What Runs |
|---|---|---|
| **ci.yml** | Push/PR to main | 4-shard parallel, lint, API tests, BDD, merge reports |
| **nightly.yml** | Daily 2:00 AM UTC | Full regression × 3 browsers + a11y + perf + security + Slack |
| **pr-validation.yml** | PR opened/updated | Smoke tests + lint + API contracts + PR comment |
| **deploy-reports.yml** | Post-CI | Deploy Allure report to GitHub Pages |

### Parallel Sharding Strategy
```
PR Opens → Lint + TypeCheck + Prettier
         → Smoke Tests (Chromium only) — 15 min gate
         
Main Push → 4 parallel shards (Chromium + Firefox + WebKit)
          → API tests
          → Cucumber BDD
          → Merge + publish reports
```

---

## 🐳 Docker & Kubernetes

### Docker
```bash
make docker-build      # Build image
make docker-run        # Run all tests in container
make docker-smoke      # Run smoke tests in container
make docker-reports    # Start Allure server (http://localhost:5252)
make docker-shards     # Run 4 parallel shards via docker-compose
```

### Kubernetes
```bash
make k8s-apply         # Deploy test Job to cluster
make k8s-status        # Check pod/job status
make k8s-logs          # Stream logs from test pods
make k8s-delete        # Clean up Job
```

K8s features:
- **Non-root security context** (UID 1001)
- **Resource limits** (2Gi memory, 2 vCPU per pod)
- **Liveness probes** on test containers
- **Node selectors** for dedicated QA nodes
- **Auto-cleanup** via `ttlSecondsAfterFinished`

---

## 📊 Reporting

Three complementary report formats generated after every run:

| Reporter | Output | Best For |
|---|---|---|
| **Playwright HTML** | `playwright-report/index.html` | Step-by-step trace viewer |
| **Allure Report** | `allure-report/index.html` | Trend analysis, history |
| **Custom Dashboard** | `test-results/custom-dashboard.html` | Executive summary, dark theme |
| **JUnit XML** | `test-results/junit.xml` | Jenkins/Azure DevOps integration |
| **JSON** | `test-results/results.json` | Programmatic processing |
| **Cucumber HTML** | `test-results/cucumber-report.html` | BDD scenario results |

```bash
make report-html         # Open Playwright report
make report-allure       # Generate + open Allure
make report-allure-serve # Live Allure server
```

---

## 🎨 Design Patterns

| Pattern | Where Applied |
|---|---|
| **Page Object Model** | All page classes inherit `BasePage` |
| **Component Objects** | `HeaderComponent` shared across pages |
| **Abstract Base Client** | `BaseApiClient` — single source for HTTP methods |
| **Factory Pattern** | `CheckoutInfoFactory`, `UserFactory` |
| **Custom Fixtures** | `test.extend<>()` — all pages injected as fixtures |
| **Strategy Pattern** | Multiple reporter classes implementing `Reporter` |
| **Builder Pattern** | Fluent API scanning with `AxeBuilder` chain |

---

## 👤 Author

**Rohit Saxena** — QA Automation Engineer

> Framework demonstrates: Playwright, TypeScript, BDD/Cucumber, REST API testing, Visual Regression, WCAG Accessibility, Performance budgets, Security testing, Network interception, Docker, Kubernetes, GitHub Actions CI/CD, Custom Reporters, Page Object Model, Data Factories.
