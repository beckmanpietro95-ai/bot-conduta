FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache git
RUN git clone https://github.com/beckmanpietro95-ai/bot-conduta.git
WORKDIR /app/bot-conduta
RUN npm install
CMD ["node", "index.js"]
