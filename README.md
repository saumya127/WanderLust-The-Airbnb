# WanderLust — Full-Stack Vacation Rental Platform

WanderLust is an Airbnb-inspired full-stack web application where users can explore, list, review, and manage vacation properties around the world. Built with the **MVC (Model-View-Controller)** architecture, it combines server-side rendering, cloud image storage, geocoded interactive maps, and session-based authentication.

---

## Key Features

- **User Authentication & Authorization:** Secure registration, login, and logout powered by **Passport.js** (`passport-local-mongoose`). Route middleware ensures only property and review creators can edit or delete their own content.
- **Property Listings (Full CRUD):** Users can create new listings with pricing, location, country, and images, as well as view, edit, and delete existing listings.
- **Ratings & Reviews:** Authenticated users can leave star ratings and comments on properties, with automatic cleanup when a listing is deleted.
- **Cloud Image Uploads:** Integrated **Multer** and **Cloudinary** (`cloudConfig.js`) for seamless image uploading and cloud storage.
- **Interactive Location Maps:** Automatic forward geocoding (`utils/geocode.js`) converts property addresses into coordinates to display interactive pins on each listing page.
- **Server-Side Validation & Error Handling:** Schema validation using **Joi** (`schema.js`), async wrapper utilities (`wrapAsync.js`), custom error classes (`ExpressError.js`), and user-friendly flash messages (`connect-flash`).

---

## Tech Stack

- **Backend:** Node.js, Express.js
- **Database:** MongoDB, Mongoose
- **Frontend:** EJS (Embedded JavaScript Templates), EJS-Mate, HTML5, CSS3, Bootstrap
- **Authentication:** Passport.js, Express-Session, Connect-Mongo
- **Media & Maps:** Cloudinary, Multer, Geocoding API
- **Validation:** Joi

---

## Project Structure

```text
WanderLust/
├── controllers/       # Route handler logic (listings, reviews, users)
├── init/              # Sample data and database initialization script
├── models/            # Mongoose schemas (Listing, Review, User)
├── public/            # Static assets (CSS stylesheets, client-side JS, map logic)
├── routes/            # Express routers (listing, review, user)
├── utils/             # Custom error handling, async wrapper, and geocoding helper
├── views/             # EJS templates (layouts, partials, listings, user auth, error pages)
├── app.js             # Main Express application entry point
├── cloudConfig.js     # Cloudinary storage configuration
├── middleware.js      # Custom authentication and authorization middlewares
└── schema.js          # Joi server-side validation schemas
