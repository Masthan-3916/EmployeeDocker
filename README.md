# Employee Management System

A frontend-only employee directory built with React and Vite. Add, edit, remove, search, filter, and export employees. Sample employees are included on first visit.

Employee records are stored in the browser's local storage. They are not shared across browsers or devices and may be lost when browser data is cleared. This application does not include authentication or a backend; do not use it to store sensitive employee information.

## Run locally

Requires Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Open the address printed by Vite. Run `npm run build` to create the production files in `dist`.

## Docker

Build and run the production image:

```sh
docker build -t employee-management-system .
docker run --rm -p 8080:80 employee-management-system
```

Open http://localhost:8080.

## Publish to Docker Hub

Create a repository named `employee-management-system` on Docker Hub, then replace `YOUR_DOCKERHUB_USERNAME` with your Docker Hub username:

```sh
docker login
docker build -t YOUR_DOCKERHUB_USERNAME/employee-management-system:latest .
docker push YOUR_DOCKERHUB_USERNAME/employee-management-system:latest
```

Anyone with access to the image can run it with:

```sh
docker run --rm -p 8080:80 YOUR_DOCKERHUB_USERNAME/employee-management-system:latest
```