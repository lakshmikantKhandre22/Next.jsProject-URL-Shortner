# SnipURL - Full-Stack URL Shortener & Analytics Dashboard

SnipURL is a premium, full-stack URL shortening and link management platform built on **Next.js 15 (App Router)**, **React 19**, **Tailwind CSS v4**, and **MongoDB/Mongoose**. It features an elegant glassmorphic dark/light UI, custom alias settings, link expiration, dynamic QR code generation, sliding-window rate limiting, and detailed visitor analytics.

---

## Key Features

1. **URL Shortening**: Generates unique, secure 6-character short codes for any valid URL.
2. **Custom Slugs**: Create custom, readable slugs (e.g. `/my-portfolio`) instead of random codes.
3. **Link Expiration**: Optionally set an expiration date and time. Once reached, the link rejects visits and redirects to a beautiful expired notice page.
4. **Interactive Dashboard**: View, search, and delete all shortened links in a responsive tabular layout.
5. **Detailed Analytics**: Real-time click graphs showing visitor volume timelines, browser market share, operating system distribution, device types, and referring domains.
6. **QR Code Generator**: Automatic client-side QR code generation with instantaneous high-quality downloads.
7. **Rate Limiting**: Sliding-window IP rate limiting (15 shorten requests per minute per IP) backed by MongoDB TTL indices to protect against spamming.
8. **Responsive Premium Aesthetics**: Harmony of vibrant purple/indigo gradients, micro-animations, theme toggles, and loading state skeletons.

---

## Project Structure

```text
/app
  ├── /[shortCode]             # Dynamic redirection route
  │     └── route.js
  ├── /analytics/[shortCode]   # Analytics details visual dashboard
  │     └── page.js
  ├── /api
  │     ├── /shorten           # Shortening and validation API
  │     │     └── route.js
  │     ├── /url/[id]          # Link deletion API
  │     │     └── route.js
  │     └── /analytics/[id]    # Aggregated stats API
  │           └── route.js
  ├── /dashboard               # List, search, delete view
  │     └── page.js
  ├── /error                   # Dynamic fallback error/expiry templates
  │     └── page.js
  ├── globals.css              # Custom styling configuration
  ├── layout.js                # Shared layouts, globalProviders
  └── page.js                  # Shortener form frontpage landing
/components
  ├── AnalyticsCharts.jsx      # Recharts visualizations
  ├── DashboardTable.jsx       # Interactive search & table lists
  ├── Navbar.jsx               # Navigation & Theme toggle header
  ├── ShortenerForm.jsx        # Validation, custom forms & QR code displays
  ├── ThemeProvider.jsx        # LocalStorage theme contexts
  └── Toast.jsx                # Elegant notification banners
/lib
  ├── db.js                    # Mongoose client cache connection
  └── rate-limiter.js          # MongoDB rate limiting check
/models
  ├── RateLimit.js             # TTL collection schema
  └── Url.js                   # Link & analytics schema
```

---

## API Documentation

- **POST `/api/shorten`**: Create a new shortened link.
  - Body: `{ originalUrl: string, customCode?: string, expiresAt?: string }`
- **GET `/api/[shortCode]`**: Retrieve the metadata of a shortened link.
- **GET `/api/analytics/[shortCode]`**: Retrieve aggregated analytics for a specific link.
- **DELETE `/api/url/[id]`**: Remove a link mapping by database ID.
- **GET `/[shortCode]`**: Redirects visitor to the target destination while capturing device metadata (masked IP, OS, browser, device, referrer).

---

## Local Setup & Installation

Follow these steps to run the application on your computer:

### 1. Prerequisites
Ensure you have **Node.js 18+** and a running instance of **MongoDB** (local community server or a MongoDB Atlas cluster) installed.

### 2. Install Dependencies
Clone the repository, navigate to the folder, and run:
```bash
npm install
```

### 3. Environment Setup
Create a file named `.env.local` in the root of the project (copying `.env.example` as a starting point) and add your MongoDB connection string:
```env
MONGODB_URI=mongodb://127.0.0.1:27017/url_shortener
```

### 4. Run the Development Server
Launch the local development environment:
```bash
npm run dev
```
Open your browser and navigate to `http://localhost:3000` to start creating short links!

### 5. Build for Production
To bundle and compile the application:
```bash
npm run build
npm run start
```
