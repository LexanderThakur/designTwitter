FROM node:24-alpine AS stage1


WORKDIR /frontend/


COPY package*.json .


RUN npm install 


COPY . .

ENV VITE_API_URL=/api/

RUN npm run build

FROM nginx:alpine AS stage2


COPY --from=stage1 /frontend/dist /usr/share/nginx/html

COPY nginx.conf /etc/nginx/conf.d/default.conf


EXPOSE 80