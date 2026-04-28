# B&S Marketplace

A full-stack **Buy & Sell** mobile app — OLX-style platform where users can browse, buy, and sell used items. Built with **Spring Boot** (backend) and **React Native + NativeWind** (frontend).

---

## Architecture

```
B&S/
├── backend/        Spring Boot 3 REST API
└── frontend/       React Native (Expo) + NativeWind
```

---

## Key Features

| Feature | Details |
|---|---|
| **Google Sign-In** | One-tap login for buyers and sellers |
| **Aadhaar Verification** | Sellers must verify identity via Aadhaar OTP before listing |
| **Browse & Search** | Filter by category, keyword, infinite scroll |
| **Create Listings** | Up to 5 photos, title, price, category, location |
| **Buy Flow** | Send purchase request → seller confirms → mark complete |
| **Activity Tab** | Unified buying + selling order history |
| **Profile** | Listings management, stats, sign out |

---

## Prerequisites

| Tool | Version |
|---|---|
| Java | 21+ |
| Maven | 3.9+ |
| Node.js | 18+ |
| Expo CLI | Latest |
| Android Studio / Xcode | For device emulator |

---

## 1 — Google OAuth Setup

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a project → **APIs & Services → Credentials → Create OAuth 2.0 Client ID**
3. Create **Web application** client ID (used by backend to verify tokens)
4. Create **Android** and **iOS** client IDs (used by the mobile app)

Set environment variables / update files:

```bash
# backend
export GOOGLE_CLIENT_ID="your-web-client-id.apps.googleusercontent.com"

# frontend — app/login.tsx, line ~15
webClientId: "your-web-client-id.apps.googleusercontent.com"
```

---

## 2 — Backend Setup

```bash
cd backend

# Run (H2 in-memory DB, demo Aadhaar mode)
./mvnw spring-boot:run

# Or with custom env
JWT_SECRET=<base64-64-bytes> GOOGLE_CLIENT_ID=<id> ./mvnw spring-boot:run
```

The API starts at **http://localhost:8080**

H2 console: http://localhost:8080/h2-console  
JDBC URL: `jdbc:h2:file:./data/marketplace`

### Production — switch to PostgreSQL

1. Create a PostgreSQL database `bs_marketplace`
2. In `application.yml`, comment H2 block and uncomment PostgreSQL block
3. Set `DB_USER` and `DB_PASSWORD` environment variables

---

## 3 — Frontend Setup

```bash
cd frontend
npm install

# Start the Expo dev server
npx expo start

# Press 'a' for Android emulator, 'i' for iOS simulator
```

### Physical device

Update `API_BASE_URL` in `services/api.ts` to your machine's LAN IP:

```ts
export const API_BASE_URL = "http://192.168.x.x:8080/api";
```

### Google Sign-In on Android

Place your `google-services.json` (from Google Cloud Console) in `frontend/`.

### Google Sign-In on iOS

Place your `GoogleService-Info.plist` in `frontend/`.

---

## 4 — Aadhaar Verification (Demo Mode)

By default the backend runs in **demo mode** — the OTP is printed to the Spring Boot console log:

```
INFO  c.b.m.service.AadhaarService - DEMO Aadhaar OTP for 1234XXXXXXXX: 847291
```

Enter this OTP in the app to complete seller verification.

### Production

Set `aadhaar.demo-mode=false` and implement `sendOtpToUidai()` in `AadhaarService.java`.  
Real Aadhaar OTP APIs require a UIDAI license (ASA/KUA entity registration).

---

## API Reference

### Auth
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/google` | Public | Exchange Google ID token for JWT |

### Products
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/products` | Public | List/search products (`?q=`, `?category=`, `?page=`, `?size=`) |
| GET | `/api/products/{id}` | Public | Get single product |
| POST | `/api/products` | JWT + sellerVerified | Create listing |
| PUT | `/api/products/{id}` | JWT (owner) | Update listing |
| DELETE | `/api/products/{id}` | JWT (owner) | Delete listing |
| POST | `/api/products/{id}/order` | JWT | Place buy request |

### User / Aadhaar
| Method | Endpoint | Auth | Description |
|---|---|---|---|
| GET | `/api/users/me` | JWT | Get own profile |
| POST | `/api/users/me/aadhaar/send-otp` | JWT | Step 1 of Aadhaar verification |
| POST | `/api/users/me/aadhaar/verify-otp` | JWT | Step 2 — unlocks seller role |
| GET | `/api/users/me/listings` | JWT | Own product listings |
| GET | `/api/users/me/orders/buying` | JWT | Orders where user is buyer |
| GET | `/api/users/me/orders/selling` | JWT | Orders where user is seller |
| PATCH | `/api/users/me/orders/{id}/status` | JWT | Update order status |

---

## Security Notes

- JWT tokens are stored in **Expo SecureStore** (not AsyncStorage)
- Aadhaar numbers are **never stored** — only a SHA-256 hash
- All seller mutations check `sellerVerified` on the server side
- Passwords don't exist — auth is fully delegated to Google OAuth2
- CORS is open for development; restrict `allowedOriginPatterns` in production
