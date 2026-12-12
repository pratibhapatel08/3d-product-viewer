# 3D Product Viewer

An interactive 3D product viewer built using React, Three.js, Node.js, Express.js, and MongoDB.

## Features

- Upload 3D models in GLB and GLTF formats.
- Rotate, zoom, and pan 3D models.
- Change background color.
- Customize model material color.
- Enable and disable wireframe mode.
- Upload HDRI environment files for realistic lighting.
- Interactive product information annotation.
- Save and retrieve viewer settings using MongoDB.

## Technology Stack

**Frontend:** React, Vite, Three.js

**Backend:** Node.js, Express.js

**Database:** MongoDB, Mongoose

**3D Libraries:** GLTFLoader, OrbitControls, RGBELoader

## Project Structure

- `client/` – React frontend application.
- `server/` – Node.js and Express backend.
- `docs/` – Technical project documentation.

## Installation

Install dependencies in the project directories:

```bash
npm install
```

Configure the backend MongoDB connection in `server/.env` using `MONGO_URI`.

Configure the frontend API URL in `client/.env` using `VITE_API_URL` if required.

## Run the Application

Start the backend and frontend using the scripts available in their respective package.json files.

## Technical Documentation

See `docs/3D_Product_Viewer_Technical_Documentation.pdf`.

## Author

Pratibha Patel
