FROM node:20-alpine
WORKDIR /app
COPY server/package.json server/package-lock.json* ./
RUN npm ci --omit=dev
COPY server/ .
ENV PORT=3000
EXPOSE 3000
CMD ["node", "index.js"]
