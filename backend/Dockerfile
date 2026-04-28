FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install --omit=dev

COPY index.js .

# Keys will be generated on first run and persisted via volume mount
RUN mkdir -p keys

EXPOSE 3000

CMD ["node", "index.js"]
