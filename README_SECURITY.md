# API Security Essentials - Learning App v2.0

🔒 A comprehensive Express.js application for learning **API Testing & Security**  
Section 10: API Security Essentials with practical examples and demonstrations

## 📚 Course Content

### Lecture 52: Common API Vulnerabilities

- ✅ SQL Injection Prevention
- ✅ XSS Prevention
- ✅ CSRF Protection
- ✅ Sensitive Data Exposure Prevention
- ✅ Broken Access Control fixes

**Vulnerable endpoints for educational purposes:**

- `GET /api/vulnerable/sql-injection-example`
- `POST /api/vulnerable/no-validation`
- `GET /api/vulnerable/sensitive-data-exposure`
- `GET /api/vulnerable/broken-access-control`

### Lecture 53: Authentication vs Authorization

- ✅ JWT Token-based Authentication
- ✅ Protected Endpoints requiring Authorization
- ✅ User Context Management

**Authentication endpoints:**

- `POST /api/auth/login` - Get JWT token
- `GET /api/auth/verify` - Verify token validity

### Lecture 54: Input Validation and Sanitization

- ✅ Joi Schema Validation
- ✅ Input Trimming & Type Checking
- ✅ Output Data Sanitization
- ✅ Password Removal from responses

**Features:**

- Comprehensive validation schemas for all data inputs
- Error messages with detailed field information
- Sanitized user outputs (passwords excluded)

### Lecture 55: Rate Limiting and Throttling Concepts

- ✅ General Rate Limiting (100 req/15 min)
- ✅ Auth Rate Limiting (5 attempts/15 min)
- ✅ Strict Rate Limiting (10 req/min for search)

**Rate limited endpoints:**

- General API: 100 requests per 15 minutes per IP
- Login endpoint: 5 attempts per 15 minutes per IP
- Search endpoint: 10 requests per 1 minute per IP

### Lecture 56: How to Test Security at the API Layer

**Tools & Techniques:**

- Postman / Insomnia for manual testing
- cURL for command-line testing
- Swagger UI for interactive API exploration
- Testing with invalid/missing tokens
- Payload manipulation to test validation

### Lecture 57: Tools and Techniques for Basic Security Checks

**Implemented Tools:**

- 🛡️ **Helmet** - Security headers & attack prevention
- ⏱️ **express-rate-limit** - Rate limiting middleware
- ✔️ **Joi** - Input validation schemas
- 🔐 **jsonwebtoken** - Secure token management
- 📖 **Swagger/OpenAPI** - API documentation

---

## 🚀 Quick Start

### Installation

```bash
npm install
```

### Running the App

```bash
# Production mode
npm start

# Development mode with auto-reload
npm run dev
```

The app will run on `http://localhost:3000`

---

## 🔐 Authentication & Testing

### Default Test Credentials

```
Username: demo_user
Password: demo_password
```

### Getting Started

1. **Login to get JWT token:**

   ```bash
   POST /api/auth/login
   Body: { "username": "demo_user", "password": "demo_password" }
   ```

2. **Copy the token from response:**

   ```json
   {
     "message": "Login successful",
     "token": "eyJhbGciOiJIUzI1NiIs...",
     "expiresIn": "1 hour"
   }
   ```

3. **Use token for protected endpoints:**
   - Add header: `Authorization: Bearer YOUR_TOKEN_HERE`
   - Example: `Authorization: Bearer eyJhbGciOiJIUzI1NiIs...`

---

## 📡 API Endpoints

### Authentication

- `POST /api/auth/login` - Login and get JWT token
- `GET /api/auth/verify` - Verify token validity (protected)

### Users (Protected - Require Authentication)

- `GET /api/users` - Get all users
- `GET /api/users/search?name=...&email=...` - Search with validation
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update entire user
- `PATCH /api/users/{id}` - Partially update user
- `DELETE /api/users/{id}` - Delete user

### Security Information

- `GET /api/security/info` - Security features overview
- `GET /api/security/headers` - Active security headers

### Educational Vulnerability Examples ⚠️

- `GET /api/vulnerable/sql-injection-example` - SQL injection demo
- `POST /api/vulnerable/no-validation` - No validation demo
- `GET /api/vulnerable/sensitive-data-exposure` - Sensitive data demo
- `GET /api/vulnerable/broken-access-control` - Access control demo

---

## 🛡️ Security Headers (Helmet)

The app implements the following security headers:

```
X-Content-Type-Options: nosniff
X-Frame-Options: DENY
X-XSS-Protection: enabled
Strict-Transport-Security: (HTTPS enforced)
Content-Security-Policy: (Restrictive)
Referrer-Policy: (Controlled)
Permissions-Policy: (Feature control)
```

---

## 🧪 Testing Examples

### Using Postman

1. **Create Login Request:**
   - Method: `POST`
   - URL: `http://localhost:3000/api/auth/login`
   - Body (JSON):
     ```json
     {
       "username": "demo_user",
       "password": "demo_password"
     }
     ```

2. **Copy Token from Response**

3. **Test Protected Endpoint:**
   - Method: `GET`
   - URL: `http://localhost:3000/api/users`
   - Headers: `Authorization: Bearer your_token_here`

### Using cURL

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"demo_user","password":"demo_password"}'

# Get users (with token)
curl http://localhost:3000/api/users \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"

# Test rate limiting
curl http://localhost:3000/api/users/search?name=test

# Test input validation
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{"name":"John","email":"invalid-email"}'
```

---

## 📚 Swagger Documentation

Interactive API documentation available at:

```
http://localhost:3000/api-docs
```

Features:

- 📖 Complete endpoint documentation
- 🧪 Try it out functionality
- 📋 Request/response examples
- 🔐 Bearer token authentication support

---

## 🎓 Learning Concepts

### Input Validation

- Joi schema validation for name, email
- Type checking and sanitization
- Detailed error messages per field
- Trimming whitespace

### Authentication

- JWT tokens with 1-hour expiration
- Bearer token in Authorization header
- Token verification middleware

### Authorization

- Protected routes requiring authentication
- User context in request object
- Role-based foundation for RBAC

### Rate Limiting Strategy

- Per-IP tracking
- Different limits for different endpoints
- Auth brute-force protection

### Data Sanitization

- `sanitizeUser()` helper removes passwords
- No sensitive data in responses
- Consistent output formatting

### Error Handling

- HTTP status codes (400, 401, 403, 404, 429)
- Detailed error messages
- Field-level validation errors
- Global error handler

---

## 🔀 Flow Diagrams

### Authentication Flow

```
1. User submits credentials → POST /api/auth/login
2. Server validates credentials
3. Server generates JWT token
4. Client stores token
5. Client includes token in Authorization header
6. Server validates token on protected routes
7. Server processes request with user context
```

### Input Validation Flow

```
1. Client sends request with data
2. Validation middleware validates against schema
3. If invalid → return 400 with field errors
4. If valid → sanitized data in req.validatedInput
5. Handler processes validated data
6. Sanitized response sent to client
```

### Rate Limiting Flow

```
1. Request arrives at endpoint
2. Rate limiter checks IP address
3. If under limit → continue
4. If exceeding limit → return 429 Too Many Requests
5. Counter resets after windowMs
```

---

## 📂 File Structure

```
api-testing-app/
├── server.js            # Main Express application
├── package.json         # Dependencies & scripts
├── README.md           # Original documentation
└── README_SECURITY.md  # This comprehensive guide
```

---

## 🔧 Configuration

### JWT Secret

⚠️ **IMPORTANT:** Change `JWT_SECRET` in production!

```javascript
const JWT_SECRET = "your-secret-key-change-in-production";
```

### Rate Limit Customization

Modify rate limiting options in server.js:

```javascript
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // Time window
  max: 100, // Max requests per window
});
```

---

## 📖 Key Learnings

✅ **Never hardcode secrets** - Use environment variables  
✅ **Always validate input** - Use schema validation libraries  
✅ **Sanitize all outputs** - Remove sensitive data  
✅ **Implement authentication** - JWT, OAuth, sessions  
✅ **Use rate limiting** - Prevent brute-force attacks  
✅ **Set security headers** - Use Helmet or similar  
✅ **Test security** - Manual testing and automated tools  
✅ **Document APIs** - Use Swagger/OpenAPI

---

## 🚀 Next Steps

1. ✅ Learn concepts from lectures 52-57
2. ✅ Experiment with provided endpoints
3. ✅ Try vulnerable endpoints (educational)
4. ✅ Test with Postman/Insomnia/cURL
5. ✅ Review source code for implementation
6. ✅ Apply concepts to your own APIs
7. ⭐ Explore additional security measures

---

## 📞 Support

For questions about the course content, refer to:

- **Lecture 52:** Common API Vulnerabilities
- **Lecture 53:** Authentication vs Authorization
- **Lecture 54:** Input Validation and Sanitization
- **Lecture 55:** Rate Limiting and Throttling Concepts
- **Lecture 56:** How to Test Security at the API Layer
- **Lecture 57:** Tools and Techniques for Basic Security Checks

---

## 📝 License

ISC

---

**Version 2.0** - Updated with comprehensive security features  
**Last Updated:** February 2026
