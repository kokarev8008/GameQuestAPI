FROM mirror.gcr.io/library/node:22-alpine

RUN apk add --no-cache openssl

WORKDIR /app

COPY package*.json ./
COPY prisma/ ./prisma/
COPY database/ ./database/

RUN npm ci

COPY . .

RUN npm run build 

EXPOSE 3000

CMD [ "sh", "-c", "npm run initDb && npm start" ]
