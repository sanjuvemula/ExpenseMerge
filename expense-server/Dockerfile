# The API deploys on its own, independently of the React client.
FROM node:22-alpine

WORKDIR /app

# Copy manifests first so the dependency layer is cached and only rebuilt
# when the dependency list actually changes.
COPY package*.json ./
RUN npm ci --omit=dev

COPY . .

# Do not run as root inside the container.
USER node

ENV NODE_ENV=production
ENV PORT=5001

EXPOSE 5001

CMD ["node", "server.js"]
