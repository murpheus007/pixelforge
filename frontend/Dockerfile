FROM node:20-alpine

WORKDIR /app

COPY package*.json ./

RUN npm config set registry https://registry.npmjs.org/ && \
    npm set fetch-retries 10 && \
    npm set fetch-retry-mintimeout 20000 && \
    npm set fetch-retry-maxtimeout 120000 && \
    for i in {1..5}; do npm install --network-timeout=600000 && break || sleep 15; done && \
    npm cache clean --force

COPY . .

EXPOSE 3000

CMD ["npm", "run", "dev"]
