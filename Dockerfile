FROM node:22-alpine AS base
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY tsconfig.json ./
COPY sample_data.csv ./
COPY src ./src
COPY scripts ./scripts

EXPOSE 3000
CMD ["npm", "run", "dev"]