FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM python:3.12-slim AS api
WORKDIR /app
COPY backend/requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY backend/main.py .

FROM api
RUN apt-get update && apt-get install -y --no-install-recommends nginx \
	&& rm -rf /var/lib/apt/lists/* /etc/nginx/sites-enabled/default
COPY --from=build /app/dist /usr/share/nginx/html
COPY --from=build /app/src ./frontend/src
COPY --from=build /app/index.html /app/package.json /app/package-lock.json /app/vite.config.js ./frontend/
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80 8000
CMD ["nginx", "-g", "daemon off;"]