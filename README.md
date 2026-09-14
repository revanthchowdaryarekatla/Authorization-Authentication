# Authorization & Authentication

A backend authentication and authorization system built with **Node.js, Express, MongoDB, JWT, bcrypt, and Nodemailer**.

This project provides a complete authentication flow including user registration, login, logout, JWT-based session authentication, email verification using OTPs, password reset using OTPs, and protected user routes.

## Features

* User registration
* Secure password hashing with bcrypt
* User login
* JWT-based authentication
* JWT stored in an HTTP-only cookie
* User logout
* Authentication middleware for protected routes
* Email account verification using OTP
* Password reset using OTP
* OTP expiration handling
* MongoDB database integration using Mongoose
* Email delivery using Nodemailer and Brevo SMTP
* Protected user-data endpoint
* CORS support with credentials

---

## Tech Stack

| Technology    | Purpose               |
| ------------- | --------------------- |
| Node.js       | JavaScript runtime    |
| Express.js    | Backend web framework |
| MongoDB       | Database              |
| Mongoose      | MongoDB ODM           |
| JWT           | Authentication tokens |
| bcryptjs      | Password hashing      |
| Nodemailer    | Email delivery        |
| Brevo SMTP    | SMTP email service    |
| cookie-parser | Cookie handling       |
| CORS          | Cross-origin requests |
| dotenv        | Environment variables |
| Nodemon       | Development server    |

---

## Project Structure

```text
Authorization-Authentication/
└── server/
    ├── config/
    │   ├── mongodb.js
    │   └── nodemailer.js
    │
    ├── controllers/
    │   ├── authController.js
    │   └── userController.js
    │
    ├── middleware/
    │   └── userAuth.js
    │
    ├── models/
    │   └── userModel.js
    │
    ├── routes/
    │   ├── authRoutes.js
    │   └── userRoutes.js
    │
    ├── .gitignore
    ├── package.json
    ├── package-lock.json
    └── server.js
```

---

# Authentication Flow

The application uses JWT authentication.

When a user successfully registers or logs in:

1. The user's credentials are validated.
2. The password is hashed using bcrypt during registration.
3. A JWT is generated containing the user's ID.
4. The JWT is stored in an HTTP-only cookie.
5. Protected routes use the authentication middleware to validate the JWT.
6. The user's ID is extracted from the JWT and attached to the request.

The token is configured to expire after **7 days**.

```text
Client
   │
   │ Register / Login
   ▼
Express API
   │
   ├── Validate credentials
   │
   ├── Hash / compare password
   │
   ├── Generate JWT
   │
   ▼
HTTP-only Cookie
   │
   ▼
Protected API
   │
   ├── Read token
   ├── Verify JWT
   └── Extract user ID
```

---

# Account Verification Flow

After registration, a user can request an email verification OTP.

The verification process works as follows:

```text
User
 │
 │ Request verification OTP
 ▼
Server
 │
 ├── Generate 6-digit OTP
 ├── Save OTP in MongoDB
 ├── Set expiration
 └── Send OTP by email
       │
       ▼
    User Email
       │
       │ Submit OTP
       ▼
Server
 │
 ├── Validate OTP
 ├── Check expiration
 └── Mark account as verified
```

The verification OTP currently expires after **24 hours**.

---

# Password Reset Flow

Users can reset their password using an email OTP.

```text
User
 │
 │ Request password reset
 ▼
Server
 │
 ├── Find user by email
 ├── Generate 6-digit OTP
 ├── Store OTP
 ├── Set 15-minute expiration
 └── Send OTP by email
       │
       ▼
    User Email
       │
       │ Email + OTP + New Password
       ▼
Server
 │
 ├── Validate OTP
 ├── Check expiration
 ├── Hash new password
 └── Update password
```

Password reset OTPs expire after **15 minutes**.

---

# Environment Variables

Create a `.env` file inside the `server` directory.

```env
PORT=4000

MONGODB_URI=your_mongodb_connection_string

JWT_SECRET=your_jwt_secret

SMTP_USER=your_smtp_username
SMTP_PASS=your_smtp_password

SENDER_EMAIL=your_sender_email

NODE_ENV=development
```

### Environment variable description

| Variable       | Description                           |
| -------------- | ------------------------------------- |
| `PORT`         | Port on which the Express server runs |
| `MONGODB_URI`  | MongoDB connection URI                |
| `JWT_SECRET`   | Secret used to sign and verify JWTs   |
| `SMTP_USER`    | SMTP username                         |
| `SMTP_PASS`    | SMTP password                         |
| `SENDER_EMAIL` | Email address used as the sender      |
| `NODE_ENV`     | Application environment               |

> **Important:** Never commit `.env` files, SMTP credentials, JWT secrets, or other sensitive credentials to GitHub.

The project already includes `.env` in `.gitignore`.

---

# Installation

## 1. Clone the repository

```bash
git clone https://github.com/revanthchowdaryarekatla/Authorization-Authentication.git
```

## 2. Navigate to the server directory

```bash
cd Authorization-Authentication/server
```

## 3. Install dependencies

```bash
npm install
```

## 4. Configure environment variables

Create a `.env` file:

```bash
touch .env
```

Add the required environment variables.

Example:

```env
PORT=4000
MONGODB_URI=mongodb://localhost:27017
JWT_SECRET=your-secret-key
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
SENDER_EMAIL=your-email@example.com
NODE_ENV=development
```

## 5. Start the server

For production-style execution:

```bash
npm start
```

For development with Nodemon:

```bash
npm run server
```

The server will run on:

```text
http://localhost:4000
```

If you configure a different `PORT`, use that port instead.

---

# API Reference

Base URL:

```text
http://localhost:4000
```

---

## Health Check

### `GET /`

Checks whether the server is running.

### Response

```text
Server running
```

---

# Authentication APIs

Base path:

```text
/api/auth
```

---

## Register

### `POST /api/auth/register`

Creates a new user account.

### Request body

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### Success response

```json
{
  "sucess": true
}
```

> The API currently uses the property name `sucess` rather than `success`.

During registration:

* The email is checked for an existing account.
* The password is hashed using bcrypt.
* The user is stored in MongoDB.
* A JWT is generated.
* The JWT is stored in an HTTP-only cookie.
* A welcome email is sent.

---

## Login

### `POST /api/auth/login`

Authenticates an existing user.

### Request body

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### Success response

```json
{
  "sucess": true
}
```

A JWT is issued and stored in an HTTP-only cookie.

---

## Logout

### `POST /api/auth/logout`

Logs the user out by clearing the authentication cookie.

### Response

```json
{
  "sucess": true,
  "message": "logged out"
}
```

---

## Send Verification OTP

### `POST /api/auth/send-verify-otp`

Sends an account verification OTP to the authenticated user's email.

### Authentication

Required.

The request must include the JWT authentication cookie.

### Response

```json
{
  "sucess": true,
  "message": "Verification OTP Sent on Email."
}
```

---

## Verify Account

### `POST /api/auth/verify-account`

Verifies the user's email address using the OTP.

### Request body

```json
{
  "otp": "123456"
}
```

The user ID is obtained from the authenticated JWT.

### Success response

```json
{
  "sucess": true,
  "message": "Email verified sucessfully"
}
```

---

## Check Authentication

### `POST /api/auth/is-auth`

Checks whether the current authentication cookie contains a valid JWT.

### Authentication

Required.

### Response

```json
{
  "sucess": true
}
```

---

## Send Password Reset OTP

### `POST /api/auth/send-reset-otp`

Sends a password reset OTP to the specified email address.

### Request body

```json
{
  "email": "john@example.com"
}
```

### Response

```json
{
  "sucess": true,
  "message": "OTP Sent to your Email."
}
```

The OTP expires after 15 minutes.

---

## Reset Password

### `POST /api/auth/reset-password`

Resets the user's password using a valid OTP.

### Request body

```json
{
  "email": "john@example.com",
  "otp": "123456",
  "newPassword": "newPassword123"
}
```

### Success response

```json
{
  "sucess": true,
  "message": "Password has been reset sucessfully"
}
```

The new password is hashed before being stored.

---

# User APIs

Base path:

```text
/api/user
```

---

## Get User Data

### `GET /api/user/data`

Returns basic information about the authenticated user.

### Authentication

Required.

### Response

```json
{
  "sucess": true,
  "userData": {
    "name": "John Doe",
    "isAccountVerified": true
  }
}
```

The endpoint returns:

* User name
* Account verification status

---

# Authentication Middleware

Protected routes use:

```text
middleware/userAuth.js
```

The middleware:

1. Reads the JWT from the `token` cookie.
2. Rejects the request if the cookie is missing.
3. Verifies the JWT using `JWT_SECRET`.
4. Extracts the user ID from the token.
5. Adds the user ID to the request.
6. Passes control to the next middleware/controller.

Conceptually:

```text
Request
   │
   ▼
Read token cookie
   │
   ├── No token ──► Not Authorized
   │
   ▼
Verify JWT
   │
   ├── Invalid ──► Not Authorized
   │
   ▼
Extract user ID
   │
   ▼
Protected Controller
```

---

# Database

The project uses **MongoDB** through Mongoose.

The database connection is established in:

```text
server/config/mongodb.js
```

The application connects using:

```text
${MONGODB_URI}/mern-auth
```

Therefore, the database used by this application is:

```text
mern-auth
```

---

# User Model

The user schema is defined in:

```text
server/models/userModel.js
```

The model contains:

| Field               | Type    | Purpose                       |
| ------------------- | ------- | ----------------------------- |
| `name`              | String  | User name                     |
| `email`             | String  | User email                    |
| `password`          | String  | Hashed password               |
| `verifyOtp`         | String  | Account verification OTP      |
| `verifyOtpExpireAt` | Number  | Verification OTP expiration   |
| `isAccountVerified` | Boolean | Email verification status     |
| `resetOtp`          | String  | Password reset OTP            |
| `resetOtpExpireAt`  | Number  | Password reset OTP expiration |

The email field is unique.

---

# Email Configuration

Email functionality is implemented using **Nodemailer**.

The SMTP configuration is located at:

```text
server/config/nodemailer.js
```

The project currently uses:

```text
smtp-relay.brevo.com
```

on port:

```text
587
```

Email functionality is used for:

* Welcome emails
* Account verification OTPs
* Password reset OTPs

---

# Security

The project implements several security mechanisms:

### Password hashing

Passwords are hashed with bcrypt before being stored.

```text
bcrypt.hash(password, 10)
```

Passwords are never intentionally stored as plain text.

### JWT authentication

JWTs are used to identify authenticated users.

### HTTP-only cookies

The authentication token is stored in an HTTP-only cookie, which prevents normal client-side JavaScript from directly accessing the token.

### Secure cookies in production

When:

```env
NODE_ENV=production
```

the authentication cookie is configured with:

```text
secure: true
sameSite: none
```

### OTP expiration

Both verification and password-reset OTPs have expiration timestamps.

---

# CORS

The server enables CORS with credentials:

```javascript
app.use(cors({
    credentials: true
}));
```

This allows the frontend to communicate with the backend while sending authentication cookies.

When connecting a frontend hosted on a different origin, the CORS configuration should be restricted to the trusted frontend origin rather than allowing arbitrary origins.

---

# Available Routes

| Method | Endpoint                    | Authentication | Purpose                     |
| ------ | --------------------------- | -------------: | --------------------------- |
| `GET`  | `/`                         |             No | Server health check         |
| `POST` | `/api/auth/register`        |             No | Register user               |
| `POST` | `/api/auth/login`           |             No | Login                       |
| `POST` | `/api/auth/logout`          |             No | Logout                      |
| `POST` | `/api/auth/send-verify-otp` |            Yes | Send verification OTP       |
| `POST` | `/api/auth/verify-account`  |            Yes | Verify email                |
| `POST` | `/api/auth/is-auth`         |            Yes | Check authentication        |
| `POST` | `/api/auth/send-reset-otp`  |             No | Send password reset OTP     |
| `POST` | `/api/auth/reset-password`  |             No | Reset password              |
| `GET`  | `/api/user/data`            |            Yes | Get authenticated user data |

---

# API Testing

You can test the API using tools such as:

* Postman
* Insomnia
* Thunder Client
* REST Client extensions
* A frontend application

For authenticated endpoints, make sure your HTTP client preserves cookies between requests.

A typical flow is:

```text
1. Register
      ↓
2. Login / authentication cookie created
      ↓
3. Send verification OTP
      ↓
4. Verify account
      ↓
5. Access protected user data
```

For password recovery:

```text
1. Send password reset OTP
      ↓
2. Receive OTP by email
      ↓
3. Submit email + OTP + new password
      ↓
4. Password updated
      ↓
5. Login with new password
```

---

# Development

Start the development server with:

```bash
npm run server
```

This uses Nodemon and automatically restarts the server when source files change.

For normal execution:

```bash
npm start
```

---

# Error Handling

The API generally returns JSON responses containing:

```json
{
  "sucess": false,
  "message": "Error message"
}
```

Examples include:

```text
missing details
User already exists
Invalid email
Invalid password
Not Authorized. Login again
Invalid OTP
OTP Expired
User not found
```

---

# Future Improvements

The current implementation provides the core authentication functionality. The following improvements would make it more production-ready:

* Add request validation using a library such as Zod, Joi, or express-validator.
* Add password-strength requirements.
* Add rate limiting to login and OTP endpoints.
* Add brute-force protection.
* Hash OTP values before storing them.
* Use cryptographically secure OTP generation instead of `Math.random()`.
* Restrict CORS to trusted frontend origins.
* Add centralized error-handling middleware.
* Use appropriate HTTP status codes instead of returning `200` for most errors.
* Add refresh-token rotation for longer-lived sessions.
* Add CSRF protection when using cookie-based authentication.
* Add authorization roles/permissions if role-based access control is required.
* Add automated tests.
* Add API documentation using OpenAPI/Swagger.
* Add request logging and monitoring.
* Add password-change functionality for authenticated users.
* Invalidate existing sessions/tokens after a password reset if required.
* Add account lockout or throttling for repeated failed login attempts.

---

# Important Implementation Notes

This project is primarily an **authentication system**. Authentication answers:

> "Who is this user?"

The current protected-route middleware verifies that a user possesses a valid JWT.

Authorization answers:

> "What is this authenticated user allowed to do?"

At the moment, the project does not implement a role/permission system such as:

```text
Admin
 ├── Create users
 ├── Delete users
 └── Manage accounts

User
 ├── View own profile
 └── Update own profile
```

If role-based authorization is added later, the user model can be extended with a role field and the middleware can check permissions before allowing access to specific routes.

---

# Recommended Production Checklist

Before deploying this project to production:

* [ ] Set a strong `JWT_SECRET`
* [ ] Configure production MongoDB
* [ ] Configure production SMTP credentials
* [ ] Set `NODE_ENV=production`
* [ ] Use HTTPS
* [ ] Restrict CORS to the frontend domain
* [ ] Add API rate limiting
* [ ] Add input validation
* [ ] Add centralized error handling
* [ ] Add security headers
* [ ] Add logging/monitoring
* [ ] Add automated tests
* [ ] Review cookie and CSRF configuration
* [ ] Never commit `.env` or secrets

---

# License

This project currently uses the **ISC** license as specified in `package.json`.

---

# Author

**Revanth Chowdary Arekatla**

GitHub:

https://github.com/revanthchowdaryarekatla
