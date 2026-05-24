# ─── Stage 1: Dependencies ────────────────────────────────────────────────────
FROM mcr.microsoft.com/playwright:v1.48.0-jammy AS deps

WORKDIR /app

COPY package*.json ./
RUN npm ci --ignore-scripts

# ─── Stage 2: Test Runner ─────────────────────────────────────────────────────
FROM mcr.microsoft.com/playwright:v1.48.0-jammy AS runner

# Security: non-root user
RUN groupadd --gid 1001 playwright && \
    useradd --uid 1001 --gid playwright --shell /bin/bash --create-home playwright

WORKDIR /app

# Copy dependencies from deps stage
COPY --from=deps /app/node_modules ./node_modules

# Copy source files
COPY --chown=playwright:playwright . .

# Install Playwright browsers as root, then switch user
RUN npx playwright install --with-deps chromium firefox webkit

# Switch to non-root user
USER playwright

# Environment defaults
ENV TEST_ENV=staging \
    CI=true \
    PLAYWRIGHT_BROWSERS_PATH=/ms-playwright

# Healthcheck
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('@playwright/test')" && echo "OK" || exit 1

# Default command: run all tests
ENTRYPOINT ["npx", "playwright", "test"]
CMD ["--reporter=list,html"]

LABEL maintainer="Rohit Saxena" \
      description="Playwright Ultimate Enterprise — Automation Framework" \
      version="2.0.0"
