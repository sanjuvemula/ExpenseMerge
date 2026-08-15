# The client builds to static files and deploys independently of the API.
# Stage 1: build the bundle.
FROM node:22-alpine AS build

WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# Vite inlines VITE_* variables at build time, so they must be present now
# rather than at container start. They are public values by design (the API
# URL and the publishable Google/Razorpay client ids), never secrets.
ARG VITE_SERVER_ENDPOINT
ARG VITE_GOOGLE_CLIENT_ID
ARG VITE_RAZORPAY_KEY_ID

RUN printf 'VITE_SERVER_ENDPOINT=%s\nVITE_GOOGLE_CLIENT_ID=%s\nVITE_RAZORPAY_KEY_ID=%s\n' \
    "$VITE_SERVER_ENDPOINT" "$VITE_GOOGLE_CLIENT_ID" "$VITE_RAZORPAY_KEY_ID" \
    > .env.production \
    && npm run build

# Stage 2: serve the built files. The final image carries no source or
# node_modules, only static assets and nginx.
FROM nginx:alpine

COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
