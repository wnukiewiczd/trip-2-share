FROM node:20
RUN npm install -g pnpm
WORKDIR /app
COPY package*.json pnpm-lock.yaml* ./
RUN pnpm install --ignore-scripts
COPY . .
CMD ["pnpm", "dev"]
