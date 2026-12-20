FROM node:20-alpine
WORKDIR /app
RUN apk add --no-cache git
RUN git clone https://github.com/beckmanpietro95-ai/bot-conduta.git .
RUN npm install
CMD ["node", "index.js"]
