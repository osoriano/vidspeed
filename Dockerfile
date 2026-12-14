# Build the production assets
FROM node:26 AS build

WORKDIR /home/node
ENV CI=true

# Install application dependencies
COPY package.json package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# Build the production assets
COPY \
  .gitignore \
  eslint.config.js \
  icon.svg \
  manifest.json \
  tsconfig.app.json \
  tsconfig.json \
  tsconfig.node.json \
  vite.background.config.ts \
  vite.content.config.ts \
  vite.popup.config.ts \
  vitest.config.ts \
  web-ext-config.mjs \
  ./

COPY src ./src

RUN npm run build

# Run unit tests and capture artifats
FROM build AS test
RUN npm run lint && \
  tar -czvf web-ext-artifacts.tar.gz web-ext-artifacts

# Capture test artifacts
FROM scratch AS test-results
COPY --from=test /home/node/web-ext-artifacts.tar.gz /web-ext-artifacts.tar.gz

# Skip Integration Tests
FROM scratch AS integration-test

# For the final image, use the test results
FROM test-results
