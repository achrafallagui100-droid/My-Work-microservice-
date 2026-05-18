FROM node:20
WORKDIR /usr/src/app
COPY api-gateway/package*.json ./
RUN npm install --legacy-peer-deps
COPY api-gateway/ .
COPY proto/ ../proto/
EXPOSE 3000
CMD ["npm", "start"]
