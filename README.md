# API Testing Learning App

A simple Express.js app designed to teach API testing with practical examples of all HTTP methods and parameter types.

## Installation

1. Install dependencies:

```bash
npm install
```

## Running the App

Start the server:

```bash
npm start
```

Or with auto-reload on file changes:

```bash
npm run dev
```

The server will run on `http://localhost:3000`

## HTTP Methods Covered

### 1. **GET** - Retrieve Data

- **Simple GET**: `GET /api/users` - Get all users
- **GET with Query Parameters**: `GET /api/users/search?name=Alice&email=alice@example.com`
- **GET with URL Parameters**: `GET /api/users/1` - Get user by ID
- **GET with Multiple URL Parameters**: `GET /api/posts/123/comments/456`

### 2. **POST** - Create New Data

- **Create User**: `POST /api/users`
  - Send JSON body:
    ```json
    {
      "name": "John Doe",
      "email": "john@example.com"
    }
    ```

### 3. **PUT** - Update Entire Resource

- **Update User**: `PUT /api/users/1`
  - Send JSON body:
    ```json
    {
      "name": "Jane Doe",
      "email": "jane@example.com"
    }
    ```

### 4. **PATCH** - Partially Update Resource

- **Partial Update**: `PATCH /api/users/1`
  - Send JSON body (only fields to update):
    ```json
    {
      "email": "newemail@example.com"
    }
    ```

### 5. **DELETE** - Remove Data

- **Delete User**: `DELETE /api/users/1` - Delete user by ID

## Testing the API

### Using cURL

```bash
# GET all users
curl http://localhost:3000/api/users

# GET with query parameters
curl "http://localhost:3000/api/users/search?name=Alice"

# GET with URL parameter
curl http://localhost:3000/api/users/1

# POST (create user)
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"John","email":"john@example.com"}'

# PUT (update user)
curl -X PUT http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name","email":"updated@example.com"}'

# PATCH (partial update)
curl -X PATCH http://localhost:3000/api/users/1 \
  -H "Content-Type: application/json" \
  -d '{"email":"newemail@example.com"}'

# DELETE (remove user)
curl -X DELETE http://localhost:3000/api/users/1
```

### Using Postman or Insomnia

1. Open Postman/Insomnia
2. Create a new request
3. Enter the URL and select HTTP method
4. Add parameters as needed:
   - **Query params**: In the "Params" tab
   - **URL params**: Directly in the URL (e.g., `/api/users/1`)
   - **Body**: In the "Body" tab as JSON
5. Send the request

## Key Concepts Learned

- **Query Parameters**: `?name=value&email=value` - Used for filtering/searching
- **URL Parameters (Path Parameters)**: `/users/:id` - Used to identify a specific resource
- **Request Body**: Data sent in POST/PUT/PATCH requests
- **HTTP Status Codes**: 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found)

## Sample Data

The app starts with 3 users:

1. Alice Johnson (ID: 1)
2. Bob Smith (ID: 2)
3. Carol White (ID: 3)

Data is stored in memory, so it resets when the server restarts.

## Next Steps

- Try each endpoint with a REST client
- Experiment with different query parameters
- Practice creating, updating, and deleting resources
- Observe HTTP response status codes
- Check the response JSON structure
