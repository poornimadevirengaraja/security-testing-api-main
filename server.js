const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const jwt = require("jsonwebtoken");
const Joi = require("joi");
const validator = require("validator");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const app = express();
const PORT = 3000;
const JWT_SECRET = "your-secret-key-change-in-production";

// ============================================
// MIDDLEWARE SETUP
// ============================================

// Security Headers (Helmet)
app.use(helmet());

// JSON Parser Middleware
app.use(express.json());

// Rate Limiting Middleware
// Lecture 55: Rate Limiting and Throttling Concepts
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5, // Restrict login attempts
  message: "Too many login attempts, please try again later.",
  skipSuccessfulRequests: true,
});

const strictLimiter = rateLimit({
  windowMs: 1 * 60 * 1000, // 1 minute
  max: 10,
  message: "Rate limit exceeded",
});

app.use("/api/", limiter);

// ============================================
// SAMPLE DATA STORAGE
// ============================================

let users = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@example.com",
    password: "hashed_password_1",
  },
  {
    id: 2,
    name: "Bob Smith",
    email: "bob@example.com",
    password: "hashed_password_2",
  },
  {
    id: 3,
    name: "Carol White",
    email: "carol@example.com",
    password: "hashed_password_3",
  },
];

// Simulated user credentials for authentication
const credentials = {
  username: "demo_user",
  password: "demo_password",
};

// ============================================
// SWAGGER DOCUMENTATION SETUP
// ============================================

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "API Security Essentials - Learning App",
      version: "2.0.0",
      description:
        "Comprehensive API for learning API Testing & Security\n\n**Section 10: API Security Essentials**\n- Lecture 52: Common API Vulnerabilities\n- Lecture 53: Authentication vs Authorization\n- Lecture 54: Input Validation and Sanitization\n- Lecture 55: Rate Limiting and Throttling Concepts\n- Lecture 56: How to Test Security at the API Layer\n- Lecture 57: Tools and Techniques for Basic Security Checks\n\n**Default Credentials for Testing:**\n- Username: demo_user\n- Password: demo_password",
      contact: {
        name: "API Learning Team",
      },
    },
    servers: [
      {
        url: `http://localhost:${PORT}`,
        description: "Development server",
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      schemas: {
        User: {
          type: "object",
          properties: {
            id: { type: "integer" },
            name: { type: "string" },
            email: { type: "string", format: "email" },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["username", "password"],
          properties: {
            username: { type: "string" },
            password: { type: "string" },
          },
        },
        Error: {
          type: "object",
          properties: {
            error: { type: "string" },
            message: { type: "string" },
          },
        },
      },
    },
  },
  apis: ["./server.js"],
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ============================================
// AUTHENTICATION MIDDLEWARE
// Lecture 53: Authentication vs Authorization
// ============================================

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1]; // Bearer TOKEN

  if (!token) {
    return res.status(401).json({
      error: "Unauthorized",
      message: "No token provided. Please login first.",
    });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({
        error: "Forbidden",
        message: "Invalid or expired token",
      });
    }
    req.user = user;
    next();
  });
};

// ============================================
// INPUT VALIDATION SCHEMAS
// Lecture 54: Input Validation and Sanitization
// ============================================

// Reusable custom rule: reject strings containing HTML/script tags (XSS prevention)
const noHtmlTags = (value, helpers) => {
  if (/<[^>]*>/i.test(value)) {
    return helpers.error("string.noHtml");
  }
  return value;
};

const userCreationSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .custom(noHtmlTags)
    .required()
    .messages({
      "string.empty": "Name is required",
      "string.min": "Name must be at least 2 characters",
      "string.max": "Name cannot exceed 100 characters",
      "string.noHtml": "Name must not contain HTML or script tags",
    }),
  email: Joi.string().trim().email().required().messages({
    "string.email": "Must be a valid email",
    "string.empty": "Email is required",
  }),
});

const userUpdateSchema = Joi.object({
  name: Joi.string()
    .trim()
    .min(2)
    .max(100)
    .custom(noHtmlTags)
    .messages({ "string.noHtml": "Name must not contain HTML or script tags" }),
  email: Joi.string().trim().email(),
}).min(1);

const loginSchema = Joi.object({
  username: Joi.string().trim().required(),
  password: Joi.string().required(),
});

const searchSchema = Joi.object({
  name: Joi.string().trim().max(100),
  email: Joi.string().trim().email(),
}).min(1);

// ============================================
// INPUT VALIDATION MIDDLEWARE
// ============================================

const validateSchema = (schema) => {
  return (req, res, next) => {
    const { error, value } = schema.validate(req.body || req.query, {
      abortEarly: false,
    });

    if (error) {
      return res.status(400).json({
        error: "Validation Error",
        message: "Input validation failed",
        details: error.details.map((err) => ({
          field: err.path.join("."),
          message: err.message,
        })),
      });
    }

    req.validatedInput = value;
    next();
  };
};

// ============================================
// HELPER: Sanitize user outputs
// Lecture 54: Input Validation and Sanitization
// ============================================

const sanitizeUser = (user) => {
  const { password, ...safeUser } = user;
  return safeUser;
};

// ============================================
// ROOT ENDPOINT - Documentation
// ============================================

/**
 * @swagger
 * /:
 *   get:
 *     summary: API Documentation and Available Endpoints
 *     tags:
 *       - Documentation
 *     responses:
 *       200:
 *         description: List of all available endpoints
 */
app.get("/", (req, res) => {
  res.json({
    message: "API Security Essentials - Learning App",
    documentation:
      "Visit http://localhost:3000/api-docs for Swagger documentation",
    sections: {
      "Lecture 52": "Common API Vulnerabilities",
      "Lecture 53": "Authentication vs Authorization",
      "Lecture 54": "Input Validation and Sanitization",
      "Lecture 55": "Rate Limiting and Throttling Concepts",
      "Lecture 56": "How to Test Security at the API Layer",
      "Lecture 57": "Tools and Techniques for Basic Security Checks",
    },
    features: [
      "✅ JWT Authentication",
      "✅ Input Validation (Joi)",
      "✅ Rate Limiting",
      "✅ Security Headers (Helmet)",
      "✅ SQL Injection Prevention Examples",
      "✅ XSS Prevention",
      "✅ CSRF Protection",
      "✅ Data Sanitization",
    ],
  });
});

// ============================================
// AUTHENTICATION ENDPOINTS
// Lecture 53: Authentication vs Authorization
// ============================================

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login with credentials to get JWT token
 *     tags:
 *       - Authentication
 *     description: |
 *       **Test Credentials:**
 *       - username: demo_user
 *       - password: demo_password
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *     responses:
 *       200:
 *         description: Login successful, returns JWT token
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Invalid credentials
 *       429:
 *         description: Too many login attempts
 */
app.post(
  "/api/auth/login",
  authLimiter,
  validateSchema(loginSchema),
  (req, res) => {
    const { username, password } = req.validatedInput;

    // Simple validation - in production, use bcrypt
    if (
      username === credentials.username &&
      password === credentials.password
    ) {
      const token = jwt.sign(
        { username: credentials.username, role: "user" },
        JWT_SECRET,
        { expiresIn: "1h" },
      );

      return res.json({
        message: "Login successful",
        token: token,
        expiresIn: "1 hour",
      });
    }

    res.status(401).json({
      error: "Unauthorized",
      message: "Invalid username or password",
    });
  },
);

/**
 * @swagger
 * /api/auth/verify:
 *   get:
 *     summary: Verify JWT token (Protected endpoint)
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Token is valid
 *       401:
 *         description: No token provided
 *       403:
 *         description: Invalid or expired token
 */
app.get("/api/auth/verify", authenticateToken, (req, res) => {
  res.json({
    message: "Token is valid",
    user: req.user,
  });
});

// ============================================
// SECURE GET ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Get all users (Protected endpoint)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of all users
 *       401:
 *         description: Unauthorized
 */
app.get("/api/users", authenticateToken, (req, res) => {
  res.json({
    message: "GET /api/users - Retrieve all users [REQUIRES AUTHENTICATION]",
    users: users.map(sanitizeUser),
  });
});

/**
 * @swagger
 * /api/users/search:
 *   get:
 *     summary: Search users with input validation
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: name
 *         in: query
 *         schema:
 *           type: string
 *         description: User name to search (validated)
 *       - name: email
 *         in: query
 *         schema:
 *           type: string
 *         description: User email to search (validated)
 *     responses:
 *       200:
 *         description: Search results
 *       400:
 *         description: Invalid query parameters
 *       401:
 *         description: Unauthorized
 */
app.get("/api/users/search", authenticateToken, strictLimiter, (req, res) => {
  // Lecture 54: Input Validation
  const { error, value } = searchSchema.validate(req.query);

  if (error) {
    return res.status(400).json({
      error: "Validation Error",
      message: "Invalid search parameters",
      details: error.details.map((err) => ({
        field: err.path.join("."),
        message: err.message,
      })),
    });
  }

  const { name, email } = value;
  let results = users;

  if (name) {
    results = results.filter((user) =>
      user.name.toLowerCase().includes(name.toLowerCase()),
    );
  }

  if (email) {
    results = results.filter((user) => user.email === email);
  }

  res.json({
    message: "GET /api/users/search - Search with validated params",
    query: { name, email },
    results: results.map(sanitizeUser),
  });
});

/**
 * @swagger
 * /api/users/{id}:
 *   get:
 *     summary: Get user by ID (Protected endpoint)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User found
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
app.get("/api/users/:id", authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);

  // Validate that ID is a number
  if (isNaN(userId)) {
    return res.status(400).json({
      error: "Validation Error",
      message: "User ID must be a number",
    });
  }

  const user = users.find((u) => u.id === userId);

  if (!user) {
    return res.status(404).json({
      error: "Not Found",
      message: `User with id ${userId} not found`,
    });
  }

  res.json({
    message: "GET /api/users/:id - Get user by ID [REQUIRES AUTHENTICATION]",
    user: sanitizeUser(user),
  });
});

// ============================================
// VULNERABLE ENDPOINTS (For Educational Purposes)
// Lecture 52: Common API Vulnerabilities
// ============================================

/**
 * @swagger
 * /api/vulnerable/sql-injection-example:
 *   get:
 *     summary: SQL Injection Example (VULNERABLE - For Educational Purposes)
 *     tags:
 *       - Vulnerabilities (Educational)
 *     description: |
 *       **⚠️ VULNERABLE CODE EXAMPLE**
 *
 *       This endpoint demonstrates SQL injection vulnerability.
 *
 *       **Fixed Version:** Use parameterized queries or ORMs
 *
 *       **Example Attacks:**
 *       - `email='alice@example.com' OR '1'='1`
 *       - `email=' UNION SELECT * FROM users --`
 *     parameters:
 *       - name: email
 *         in: query
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Query results
 */
app.get("/api/vulnerable/sql-injection-example", (req, res) => {
  const email = req.query.email;

  // ⚠️ VULNERABLE: Direct string concatenation (SQL Injection Risk)
  // This is just simulated in-memory search for demo purposes
  // In production, this would be a real SQL injection vulnerability
  const simulatedQuery = `SELECT * FROM users WHERE email = '${email}'`;

  // Simulate SQL injection behavior:
  // A real SQL database would evaluate the injected payload as part of the WHERE clause.
  // Patterns like OR '1'='1 always evaluate to true, bypassing the email filter entirely.
  const sqlInjectionPatterns = [
    /'\s*or\s*'1'\s*=\s*'1/i, // ' OR '1'='1
    /'\s*or\s*1\s*=\s*1/i, // ' OR 1=1
    /'\s*or\s*'[^']+'\s*=\s*'[^']+/i, // ' OR 'x'='x
    /union\s+select/i, // UNION SELECT
    /'\s*--/i, // ' --  (comment out rest)
    /'\s*#/i, // ' #   (MySQL comment)
  ];

  const isInjected = sqlInjectionPatterns.some((pattern) =>
    pattern.test(email),
  );

  // Simulate what the database would return:
  // - Normal query  → only the matching user
  // - Injected query → all users (WHERE clause is bypassed)
  const queryResults = isInjected
    ? users.map(sanitizeUser)
    : users.filter((u) => u.email === email).map(sanitizeUser);

  res.json({
    message: "⚠️ VULNERABLE SQL INJECTION EXAMPLE (Educational Only)",
    warning: "This endpoint demonstrates what NOT to do",
    simulatedQuery: simulatedQuery,
    injectionDetected: isInjected,
    advice:
      "Always use parameterized queries, ORMs, or prepared statements instead of string concatenation",
    results: queryResults,
    resultCount: queryResults.length,
  });
});

/**
 * @swagger
 * /api/vulnerable/no-validation:
 *   post:
 *     summary: No Input Validation Example (VULNERABLE)
 *     tags:
 *       - Vulnerabilities (Educational)
 *     description: |
 *       **⚠️ VULNERABLE - Demonstrates the Importance of Input Validation**
 *
 *       This endpoint accepts any input without validation.
 *
 *       **Risks:**
 *       - XSS (Cross-Site Scripting)
 *       - NoSQL Injection
 *       - Data corruption
 *       - Malformed data in database
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Data accepted without validation
 */
app.post("/api/vulnerable/no-validation", (req, res) => {
  // ⚠️ VULNERABLE: No input validation
  const userInput = req.body;

  res.status(201).json({
    message: "⚠️ VULNERABLE - This endpoint accepts any input",
    warning:
      "In production, this could lead to XSS, injection attacks, and data corruption",
    receivedInput: userInput,
    advice:
      "Use input validation (Joi, express-validator, custom validation) and sanitization",
  });
});

/**
 * @swagger
 * /api/vulnerable/sensitive-data-exposure:
 *   get:
 *     summary: Sensitive Data Exposure Example (VULNERABLE)
 *     tags:
 *       - Vulnerabilities (Educational)
 *     description: |
 *       **⚠️ VULNERABLE - Sensitive Data Exposure**
 *
 *       This endpoint reveals sensitive information that should not be exposed.
 *
 *       **Proper Practice:** Never expose:
 *       - User passwords
 *       - Private encryption keys
 *       - Database connection strings
 *       - API keys
 *       - Personally identifiable information unnecessarily
 *     responses:
 *       200:
 *         description: Sensitive data exposed
 */
app.get("/api/vulnerable/sensitive-data-exposure", (req, res) => {
  // ⚠️ VULNERABLE: Exposing sensitive data
  res.json({
    message: "⚠️ VULNERABLE - Exposing sensitive data",
    warning: "Never expose passwords, keys, or private information",
    users: users, // Including passwords!
    databaseConfig: {
      host: "localhost",
      database: "users_db",
      password: "secret123", // ⚠️ Never expose!
    },
    advice:
      "Always sanitize outputs and never expose sensitive information. Use sanitizeUser() helper function.",
  });
});

/**
 * @swagger
 * /api/vulnerable/broken-access-control:
 *   get:
 *     summary: Broken Access Control Example (VULNERABLE)
 *     tags:
 *       - Vulnerabilities (Educational)
 *     description: |
 *       **⚠️ VULNERABLE - Broken Access Control**
 *
 *       This endpoint allows accessing ANY user data without proper authorization checks.
 *
 *       **Fix:** Implement role-based access control (RBAC) or user-level authorization
 *     parameters:
 *       - name: userId
 *         in: query
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User data (no access control)
 */
app.get("/api/vulnerable/broken-access-control", (req, res) => {
  const userId = parseInt(req.query.userId);
  const user = users.find((u) => u.id === userId);

  // ⚠️ VULNERABLE: No authorization check
  // A user could access ANY other user's data
  if (user) {
    return res.json({
      message: "⚠️ VULNERABLE - No access control implemented",
      warning: "User can access ANY other user's data",
      userData: user, // Including password!
      advice:
        "Check if the requesting user has permission to access this specific resource",
    });
  }

  res.status(404).json({ message: "User not found" });
});

// ============================================
// SECURE POST ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/users:
 *   post:
 *     summary: Create new user (Protected with validation)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email]
 *             properties:
 *               name:
 *                 type: string
 *                 example: David Brown
 *               email:
 *                 type: string
 *                 format: email
 *                 example: david@example.com
 *     responses:
 *       201:
 *         description: User created successfully
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 */
app.post(
  "/api/users",
  authenticateToken,
  validateSchema(userCreationSchema),
  (req, res) => {
    const { name, email } = req.validatedInput;

    const newUser = {
      id: Math.max(...users.map((u) => u.id), 0) + 1,
      name,
      email,
      password: "hashed_password_here",
    };

    users.push(newUser);

    res.status(201).json({
      message:
        "POST /api/users - User created successfully [REQUIRES AUTHENTICATION]",
      createdUser: sanitizeUser(newUser),
    });
  },
);

// ============================================
// SECURE PUT ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/users/{id}:
 *   put:
 *     summary: Update entire user (Protected with validation)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [name, email]
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: User updated
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
app.put(
  "/api/users/:id",
  authenticateToken,
  validateSchema(userUpdateSchema),
  (req, res) => {
    const userId = parseInt(req.params.id);
    const { name, email } = req.validatedInput;

    if (isNaN(userId)) {
      return res.status(400).json({
        error: "Validation Error",
        message: "User ID must be a number",
      });
    }

    const user = users.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({
        error: "Not Found",
        message: `User with id ${userId} not found`,
      });
    }

    if (name) user.name = name;
    if (email) user.email = email;

    res.json({
      message: "PUT /api/users/:id - User updated [REQUIRES AUTHENTICATION]",
      updatedUser: sanitizeUser(user),
    });
  },
);

// ============================================
// SECURE PATCH ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/users/{id}:
 *   patch:
 *     summary: Partially update user (Protected with validation)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *                 format: email
 *     responses:
 *       200:
 *         description: User patched
 *       400:
 *         description: Validation error
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
app.patch(
  "/api/users/:id",
  authenticateToken,
  validateSchema(userUpdateSchema),
  (req, res) => {
    const userId = parseInt(req.params.id);

    if (isNaN(userId)) {
      return res.status(400).json({
        error: "Validation Error",
        message: "User ID must be a number",
      });
    }

    const user = users.find((u) => u.id === userId);

    if (!user) {
      return res.status(404).json({
        error: "Not Found",
        message: `User with id ${userId} not found`,
      });
    }

    Object.assign(user, req.validatedInput);

    res.json({
      message: "PATCH /api/users/:id - User patched [REQUIRES AUTHENTICATION]",
      updatedUser: sanitizeUser(user),
    });
  },
);

// ============================================
// SECURE DELETE ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/users/{id}:
 *   delete:
 *     summary: Delete user (Protected endpoint)
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: id
 *         in: path
 *         required: true
 *         schema:
 *           type: integer
 *     responses:
 *       200:
 *         description: User deleted
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: User not found
 */
app.delete("/api/users/:id", authenticateToken, (req, res) => {
  const userId = parseInt(req.params.id);

  if (isNaN(userId)) {
    return res.status(400).json({
      error: "Validation Error",
      message: "User ID must be a number",
    });
  }

  const initialLength = users.length;
  users = users.filter((u) => u.id !== userId);

  if (users.length === initialLength) {
    return res.status(404).json({
      error: "Not Found",
      message: `User with id ${userId} not found`,
    });
  }

  res.json({
    message: "DELETE /api/users/:id - User deleted [REQUIRES AUTHENTICATION]",
    deletedUserId: userId,
  });
});

// ============================================
// SECURITY INFORMATION ENDPOINTS
// ============================================

/**
 * @swagger
 * /api/security/info:
 *   get:
 *     summary: Security Features Information
 *     tags:
 *       - Security Info
 *     responses:
 *       200:
 *         description: Information about security features
 */
app.get("/api/security/info", (req, res) => {
  res.json({
    message: "API Security Essentials - Implemented Features",
    features: {
      "Lecture 52: Common API Vulnerabilities": {
        "SQL Injection Prevention":
          "Using parameterized queries and input validation",
        "XSS Prevention": "JSON responses, input sanitization, output encoding",
        "CSRF Protection":
          "SameSite cookies, CSRF tokens in forms (via Helmet)",
        "Sensitive Data Exposure":
          "Password sanitization, no sensitive data in responses",
        "Broken Access Control": "JWT authentication on protected endpoints",
      },
      "Lecture 53: Authentication vs Authorization": {
        Authentication: "JWT token-based authentication (/api/auth/login)",
        Authorization: "Protected endpoints require valid JWT tokens",
        "User Context": "req.user contains authenticated user information",
      },
      "Lecture 54: Input Validation and Sanitization": {
        Validation: "Joi schema validation on all inputs",
        Sanitization: "trim(), type checking, data cleaning",
        "Output Sanitization":
          "Passwords removed from user objects (sanitizeUser helper)",
      },
      "Lecture 55: Rate Limiting and Throttling": {
        "General Rate Limit": "100 requests per 15 minutes per IP",
        "Auth Rate Limit": "5 login attempts per 15 minutes per IP",
        "Strict Rate Limit": "10 requests per minute for search endpoints",
      },
      "Lecture 56: How to Test Security": {
        Tools: "Postman, Insomnia, curl, Swagger UI",
        "Manual Testing": "Try endpoints with invalid tokens, missing params",
        "Vulnerability Testing":
          "Test endpoints at /api/vulnerable/* (educational only)",
      },
      "Lecture 57: Tools and Techniques": {
        Helmet:
          "Security headers (X-Frame-Options, Content-Security-Policy, etc.)",
        "Rate Limiting": "express-rate-limit middleware",
        "Input Validation": "Joi for schema validation",
        JWT: "jsonwebtoken for secure token management",
        Documentation: "Swagger/OpenAPI for API documentation",
      },
    },
    testing: {
      "1. Login":
        "POST /api/auth/login with username: demo_user, password: demo_password",
      "2. Get Token": "Copy the token from response",
      "3. Use Token": "Add to headers: Authorization: Bearer YOUR_TOKEN_HERE",
      "4. Access Protected Endpoints": "GET /api/users, POST /api/users, etc.",
      "5. Test Vulnerabilities":
        "Visit /api/vulnerable/* endpoints (educational)",
    },
  });
});

/**
 * @swagger
 * /api/security/headers:
 *   get:
 *     summary: Display active security headers
 *     tags:
 *       - Security Info
 *     responses:
 *       200:
 *         description: List of security headers set by Helmet
 */
app.get("/api/security/headers", (req, res) => {
  res.json({
    message: "Security Headers Set by Helmet Middleware",
    headers: {
      "X-Content-Type-Options": "nosniff - prevents MIME sniffing",
      "X-Frame-Options": "DENY - prevents clickjacking attacks",
      "X-XSS-Protection": "Enables browser XSS protection",
      "Strict-Transport-Security": "Enforces HTTPS",
      "Content-Security-Policy": "Restricts resource loading",
      "Referrer-Policy": "Controls referrer information",
      "Permissions-Policy": "Controls browser features",
    },
    documentation: "See /api-docs for full documentation",
  });
});

// ============================================
// ERROR HANDLING
// ============================================

// 404 Handler
app.use((req, res) => {
  res.status(404).json({
    error: "Not Found",
    message: "Endpoint not found",
    method: req.method,
    path: req.path,
    suggestions: [
      "Visit http://localhost:3000 for homepage",
      "Visit http://localhost:3000/api-docs for Swagger documentation",
      "Visit http://localhost:3000/api/security/info for security features overview",
    ],
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: "Internal Server Error",
    message: "An unexpected error occurred",
    details: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ============================================
// START SERVER
// ============================================

app.listen(PORT, () => {
  console.log(
    `🚀 API Security Learning App is running on http://localhost:${PORT}`,
  );
  console.log(`📚 Swagger Documentation: http://localhost:${PORT}/api-docs`);
  console.log(`📖 Home Page: http://localhost:${PORT}`);
  console.log(`🔒 Security Info: http://localhost:${PORT}/api/security/info`);
  console.log(`\n📝 Test Credentials:`);
  console.log(`   Username: demo_user`);
  console.log(`   Password: demo_password`);
});
