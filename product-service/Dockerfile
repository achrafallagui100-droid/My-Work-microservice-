FROM node:20
WORKDIR /usr/src/app
COPY product-service/package*.json ./
RUN npm install --legacy-peer-deps && npm rebuild sqlite3 --build-from-source
COPY product-service/ .
COPY proto/ ../proto/
EXPOSE 50051
CMD ["npm", "start"]
