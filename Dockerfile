FROM node:24-bookworm-slim AS build
WORKDIR /app
COPY package*.json ./
RUN --mount=type=secret,id=ca if [ -f /run/secrets/ca ]; then export NODE_EXTRA_CA_CERTS=/run/secrets/ca; fi; npm ci --no-audit
COPY . .
RUN npm run build && npm prune --omit=dev --offline
FROM node:24-bookworm-slim
WORKDIR /app
COPY --from=build /app/node_modules node_modules
COPY --from=build /app/dist dist
COPY migrations migrations
COPY server.ts model.ts artwork.ts package.json ./
RUN chmod -R a+rX /app && mkdir /data && chown node:node /data
ENV HOST=0.0.0.0 NODE_ENV=production DATA_DIR=/data
USER node
VOLUME /data
EXPOSE 3000
CMD ["node","server.ts"]
