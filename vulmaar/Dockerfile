FROM node:22-slim
WORKDIR /app
COPY package.json server.js ./
COPY kern kern
COPY public public
RUN mkdir data && chown node data
USER node
ENV NODE_ENV=production DATABASE=/app/data/vulmaar.db
VOLUME /app/data
EXPOSE 3000
CMD ["node", "server.js"]
