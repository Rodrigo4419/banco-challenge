# Stage 1: Build the Angular app
FROM node:18-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .
RUN npm run build

# Stage 2: Serve with Node (SSR)
FROM node:18-alpine

WORKDIR /app

# The Angular 17 application builder bundles everything into server.mjs
COPY --from=build /app/dist ./dist

EXPOSE 4000

ENV PORT=4000

CMD ["node", "dist/frontend/server/server.mjs"]
