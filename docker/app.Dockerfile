FROM node:24-alpine
WORKDIR /app
RUN apk add --no-cache bash && npm install -g pnpm@11.20.0
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
