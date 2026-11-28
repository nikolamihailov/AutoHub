# 🚗 AutoHub – Full Stack Car Marketplace

**Live demo:** https://autohub-k.vercel.app

![AutoHub home page](docs/screenshots/home.webp)

## Overview
AutoHub is a modern, full-stack car marketplace where users can browse, sell, and manage car listings. Built with a **Node.js/Express + MongoDB backend** and an **Angular frontend**, it delivers a seamless experience for guests, registered users, and administrators.

The app features **infinite scrolling, search, category filters, sorting, photo galleries, image uploads (stored as WebP in Vercel Blob), authentication guards, admin management tools, and a responsive design** for all devices.

---

## 🛠️ Technologies Used

### **Backend Stack**
[![Node.js](https://img.shields.io/badge/Node.js-✓-green)](https://nodejs.org/)
[![Express.js](https://img.shields.io/badge/Express.js-✓-lightgrey)](https://expressjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-✓-blue)](https://www.typescriptlang.org/)
[![MongoDB](https://img.shields.io/badge/MongoDB-✓-4DB33D)](https://www.mongodb.com/)
[![Mongoose](https://img.shields.io/badge/Mongoose-✓-orange)](https://mongoosejs.com/)
[![JWT](https://img.shields.io/badge/JWT-✓-blue)](https://jwt.io/)
[![bcryptjs](https://img.shields.io/badge/bcryptjs-✓-blueviolet)](https://www.npmjs.com/package/bcryptjs)
[![Vercel Blob](https://img.shields.io/badge/Vercel_Blob-✓-black)](https://vercel.com/docs/vercel-blob)

### **Frontend Stack**
[![Angular](https://img.shields.io/badge/Angular-✓-red)](https://angular.dev/)
[![Angular Material](https://img.shields.io/badge/Angular_Material-✓-blue)](https://material.angular.dev/)
[![Angular Animations](https://img.shields.io/badge/Angular_Animations-✓-green)](https://angular.dev/guide/animations)
[![Toastr](https://img.shields.io/badge/Toastr-✓-orange)](https://www.npmjs.com/package/ngx-toastr)
[![TypeScript](https://img.shields.io/badge/TypeScript-✓-blue)](https://www.typescriptlang.org/)

### **Hosting**
[![Vercel](https://img.shields.io/badge/Vercel-✓-black)](https://vercel.com/) – frontend and API deployed as one project

---

## 📌 Table of Contents
- [Project Overview](#-project-overview)
- [Features](#-features)
- [Screenshots](#-screenshots)
- [Running the Application](#-running-the-application)
- [Deployment (Vercel)](#️-deployment-vercel)
- [Testing Data](#testing-data)

---

## 📖 Project Overview
AutoHub is designed for **three user roles**:
- **Guests** – explore and search listings
- **Registered Users** – manage their own listings and saved offers
- **Admins** – control the platform with advanced management tools

The platform is responsive, interactive, and built for **speed, security, and usability**.

---

## ✨ Features

### **Guest Features** 🧭
- 🔍 **Search & Filter** – by brand or model, with one-tap category chips
- 📊 **Sort** – by price or creation date
- 🖼️ **Photo Galleries** – full-size viewer with arrows, counter and thumbnails
- 📄 **About Us** & **Contact Us** pages
- 🛡️ Authentication guards for protected pages
- 🎨 Animations, form validations, and toast notifications

---

### **Logged-In User Features** 👤
- All **guest features** plus:
- 📝 **Profile Management** – edit info & upload a profile photo
- 🚘 **Offer Management** – add, edit, delete car offers
- 📸 **Photo Uploads** – drag & drop a main photo and up to 10 gallery photos; set any photo as the main one.
  Photos are resized and converted to WebP in the browser before upload
- 🏷️ **Mark as Sold** – hide offers from public view
- ❤️ **Saved Offers** – add/remove offers to favorites
- 🏢 **Dealership Offers** – view all offers from a dealership account (private users' offers are hidden)

---

### **Admin Features** 🛠️
- All **logged-in user features** plus:
- 📋 **Admin Dashboard** – platform statistics and quick links, with tabs between sections
- 👥 **User Management** – search & delete accounts
- 🗂️ **Category Management** – create, edit and delete categories with icon upload
- 🚗 **Car Offer Management** – moderate every listing
- 🔐 Full access to **all offers** and moderation tools

---

## 🎨 Theme & UX
- Consistent design system (colour, radius and shadow tokens) shared by every page
- Custom components combined with Angular Material
- Smooth animations with Angular Animations
- Toast notifications for instant feedback
- Responsive layout for mobile & desktop
- Form validations for authentication and listings

---

## 📸 Screenshots

| Car offers | Offer details |
|---|---|
| ![Car offers with filters](docs/screenshots/car-offers.webp) | ![Offer details](docs/screenshots/car-offer-details.webp) |

| Create an offer | Mobile |
|---|---|
| ![Create offer form](docs/screenshots/create-offer.webp) | ![Mobile views](docs/screenshots/mobile.webp) |

---

## 🚀 Running the Application

### **Back-end**

- Create `server/.env` with `MONGO_DB_URL_SEC`, `DB_NAME`, `JWT_SECRET` and `BLOB_READ_WRITE_TOKEN`
  (the Blob token is used for image uploads – get it from your Vercel Blob store)

```bash
# Navigate to server
cd server

# Install dependencies
npm install

# Start server (http://localhost:5173, API under /api)
npm run dev
```

### **Front-end**
- `src/environments/environments.ts` is gitignored. On Vercel it is generated by `npm run build`
  (`BASE_URL` = `/api`). For local development create it once:

```ts
export const environment = {
  BASE_URL: 'http://localhost:5173/api',
};
```

```bash
# Navigate to client
cd client

# Install dependencies
npm install

# Start client
npm run start
```

---

## ☁️ Deployment (Vercel)

The app is deployed as **one Vercel project** with two services, configured in the root `vercel.json`:

- `client` (Angular) serves every path, with an SPA fallback to `index.html`
- `server` (Express) serves `/api/*`, so the client calls the API on the same domain (`BASE_URL = /api`)

Environment variables (Project → Settings → Environment Variables):
`MONGO_DB_URL_SEC`, `DB_NAME`, `JWT_SECRET`, and `BLOB_READ_WRITE_TOKEN` (added automatically when a Blob store is connected).

- The server is bundled with esbuild into `server/dist/vercel.cjs` (loaded by `server/index.cjs`), because Vercel
  Services ships the function without `node_modules`. Keep the server free of native modules (no sharp/bcrypt).
- Images are resized and converted to WebP in the browser, sent to `POST /api/uploads` as base64 JSON
  and stored in Vercel Blob. The DB only accepts Blob URLs for image fields.
- `GET /api/health` reports whether the database and Blob storage are configured.
- MongoDB Atlas must allow connections from Vercel (Network Access → `0.0.0.0/0`).
- `server/scripts/migrate-images-to-blob.ts` moved the existing images to Blob (see `IMAGE_CREDITS.md`).

---

## Testing Data
- When a user is created they automatically get empty `carOffers` and `savedCarOffers` arrays
- The link below contains users, categories and car offers ready to import into the DB
- Once you import all the collections, you can log in with:
  - email: `koleto@abv.bg`
  - password: `123456`

- https://drive.google.com/drive/folders/1XC08Wk9idxa-n7C-BKALy13A8bZCKt2T?usp=drive_link

Demo car photos come from Wikimedia Commons under free licences – see [IMAGE_CREDITS.md](IMAGE_CREDITS.md).
