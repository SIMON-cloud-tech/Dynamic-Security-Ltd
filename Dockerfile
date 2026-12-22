# ── Base image ──
FROM node:22-alpine
# ── Set working directory ──
WORKDIR /app

# ── Copy root package.json (for concurrently, if any) ──
COPY package*.json ./
RUN npm install || true

# ── BACKEND ──
COPY backend/ ./backend/
WORKDIR /app/backend
RUN npm install

# ── FRONTEND ──
WORKDIR /app
COPY frontend/ ./frontend/
WORKDIR /app/frontend
RUN npm install && npm run build

# ── Move built frontend to backend's public & dist-server folders ──
WORKDIR /app
RUN rm -rf ./backend/public ./backend/dist-server \
 && mkdir -p ./backend/public ./backend/dist-server \
 && cp -r ./frontend/dist/client/* ./backend/public/ \
 && cp -r ./frontend/dist/server/* ./backend/dist-server/ \
 && printf '{"type":"module"}\n' > ./backend/dist-server/package.json
 
# ── Expose port ──
EXPOSE 5000

# ── Start backend ──
WORKDIR /app/backend
CMD ["node", "server.js"]
