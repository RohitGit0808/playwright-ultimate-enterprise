# ═══════════════════════════════════════════════════════════════════════════════
# Playwright Ultimate Enterprise — Makefile
# ═══════════════════════════════════════════════════════════════════════════════

.PHONY: help install setup clean

# Default target
.DEFAULT_GOAL := help

ENV ?= dev
WORKERS ?= 4
SHARD ?= 1
TOTAL_SHARDS ?= 4

help: ## Show this help message
	@echo ""
	@echo "  🎭 Playwright Ultimate Enterprise — Available Commands"
	@echo "  ══════════════════════════════════════════════════════"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | \
		awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-30s\033[0m %s\n", $$1, $$2}'
	@echo ""

# ─── Setup ────────────────────────────────────────────────────────────────────

install: ## Install Node.js dependencies
	npm ci

setup: install ## Install deps + Playwright browsers
	npx playwright install --with-deps

setup-chromium: install ## Install Chromium only (faster)
	npx playwright install chromium --with-deps

# ─── Test Execution ───────────────────────────────────────────────────────────

test: ## Run all Playwright tests
	npm test

test-smoke: ## Run @smoke tagged tests
	npm run test:smoke

test-regression: ## Run @regression tagged tests
	npm run test:regression

test-critical: ## Run @critical tagged tests
	npm run test:critical

test-api: ## Run API tests only
	npm run test:api

test-e2e: ## Run E2E UI tests only
	npm run test:e2e

test-visual: ## Run visual regression (creates snapshots)
	npm run test:visual

test-visual-check: ## Run visual regression (compare only)
	npm run test:visual:check

test-a11y: ## Run accessibility tests
	npm run test:a11y

test-perf: ## Run performance tests
	npm run test:perf

test-security: ## Run security tests
	npm run test:security

test-hybrid: ## Run API+UI hybrid tests
	npm run test:hybrid

test-network: ## Run network interception tests
	npm run test:network

# ─── Browser-Specific ─────────────────────────────────────────────────────────

test-chrome: ## Run tests on Chrome
	npm run test:chrome

test-firefox: ## Run tests on Firefox
	npm run test:firefox

test-webkit: ## Run tests on WebKit/Safari
	npm run test:webkit

test-mobile: ## Run tests on mobile viewports
	npm run test:mobile

test-all-browsers: ## Run smoke tests across all browsers
	npx playwright test --grep @smoke

# ─── Sharding ─────────────────────────────────────────────────────────────────

test-shard: ## Run a specific shard (SHARD=1 TOTAL_SHARDS=4)
	npx playwright test --shard=$(SHARD)/$(TOTAL_SHARDS)

test-parallel: ## Run with custom workers (WORKERS=8)
	npx playwright test --workers=$(WORKERS)

# ─── Debug & Dev ──────────────────────────────────────────────────────────────

test-headed: ## Run in headed mode (visible browser)
	npm run test:headed

test-debug: ## Run in debug/step mode
	npm run test:debug

test-ui: ## Open Playwright UI Mode
	npm run test:ui

codegen: ## Launch Playwright codegen
	npm run codegen

trace-view: ## View trace file interactively
	npx playwright show-trace test-results/trace.zip

# ─── BDD / Cucumber ───────────────────────────────────────────────────────────

cucumber: ## Run all Cucumber BDD tests
	npm run cucumber

cucumber-smoke: ## Run @smoke Cucumber scenarios
	npm run cucumber:smoke

cucumber-regression: ## Run @regression Cucumber scenarios
	npm run cucumber:regression

# ─── Reports ──────────────────────────────────────────────────────────────────

report-html: ## Open Playwright HTML report
	npm run report:html

report-allure: ## Generate & open Allure report
	npm run report:allure

report-allure-serve: ## Serve allure-results live
	npx allure serve allure-results

# ─── Code Quality ─────────────────────────────────────────────────────────────

lint: ## Run ESLint
	npm run lint

lint-fix: ## Run ESLint with auto-fix
	npm run lint:fix

format: ## Format with Prettier
	npm run format

format-check: ## Check Prettier formatting
	npm run format:check

typecheck: ## Run TypeScript type check
	npm run typecheck

quality: lint typecheck format-check ## Run all quality checks

# ─── Docker ───────────────────────────────────────────────────────────────────

docker-build: ## Build Docker image
	docker build -t playwright-ultimate-enterprise:latest -f docker/Dockerfile .

docker-run: ## Run tests inside Docker
	docker-compose -f docker/docker-compose.yml run --rm playwright

docker-smoke: ## Run smoke tests in Docker
	docker-compose -f docker/docker-compose.yml --profile smoke run --rm playwright-smoke

docker-reports: ## Start Allure report server
	docker-compose -f docker/docker-compose.yml --profile reports up -d allure allure-ui
	@echo "✅ Allure UI: http://localhost:5252"

docker-shards: ## Run CI shards in Docker
	docker-compose -f docker/docker-compose.ci.yml up

docker-clean: ## Remove Docker containers and images
	docker-compose -f docker/docker-compose.yml down --rmi local -v

# ─── Kubernetes ───────────────────────────────────────────────────────────────

k8s-apply: ## Apply K8s manifests
	kubectl apply -f k8s/namespace.yml
	kubectl apply -f k8s/configmap.yml
	kubectl apply -f k8s/test-runner-job.yml

k8s-status: ## Check K8s job status
	kubectl get jobs -n playwright-testing
	kubectl get pods -n playwright-testing

k8s-logs: ## Stream K8s pod logs
	kubectl logs -f -l app=playwright-ultimate-enterprise -n playwright-testing

k8s-delete: ## Delete K8s test job
	kubectl delete job playwright-test-run -n playwright-testing --ignore-not-found

# ─── Cleanup ──────────────────────────────────────────────────────────────────

clean: ## Clean all generated files
	npm run clean

clean-auth: ## Remove saved auth state
	rm -rf .auth/

clean-snapshots: ## Remove visual test snapshots
	find tests/visual -name "*.png" -delete

clean-all: clean clean-auth ## Clean everything including auth

# ─── Environment ──────────────────────────────────────────────────────────────

env-dev: ## Set environment to dev
	@export TEST_ENV=dev && echo "✅ Using DEV environment"

env-staging: ## Set environment to staging
	@export TEST_ENV=staging && echo "✅ Using STAGING environment"

env-prod: ## Set environment to prod (read-only)
	@export TEST_ENV=prod && echo "⚠️  Using PROD — read-only tests only!"

# ─── Full Flows ───────────────────────────────────────────────────────────────

ci: quality setup test-smoke test-api ## Full CI pipeline (local simulation)
	@echo "✅ CI pipeline complete"

full-run: quality test report-allure ## Quality + full test + report
	@echo "✅ Full run complete"

onboarding: setup test-smoke ## New dev onboarding: setup + smoke
	@echo "✅ Ready for development"
