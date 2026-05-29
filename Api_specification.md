# API_SPECIFICATION.md

# Dhiti API Specification

Version: 1.0

Base URL:

```text
/api/v1
```

Authentication:

```text
JWT Bearer Token
```

---

# Standard Response Format

## Success Response

```json
{
  "success": true,
  "data": {}
}
```

---

## Error Response

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Error description"
  }
}
```

---

# Module 1: Authentication

---

## Register User

### Endpoint

```http
POST /auth/register
```

### Request

```json
{
  "username": "kshitij",
  "email": "user@example.com",
  "password": "Password123"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "user_id": "123"
  }
}
```

---

## Login User

### Endpoint

```http
POST /auth/login
```

### Request

```json
{
  "email": "user@example.com",
  "password": "Password123"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "access_token": "jwt_token",
    "user": {}
  }
}
```

---

## Logout User

### Endpoint

```http
POST /auth/logout
```

### Auth Required

Yes

### Response

```json
{
  "success": true
}
```

---

# Module 2: User Profile

---

## Get Profile

### Endpoint

```http
GET /users/me
```

### Auth Required

Yes

### Response

```json
{
  "success": true,
  "data": {
    "username": "",
    "email": "",
    "preferred_language": ""
  }
}
```

---

## Update Profile

### Endpoint

```http
PUT /users/me
```

### Request

```json
{
  "username": "new_username",
  "preferred_language": "English"
}
```

### Response

```json
{
  "success": true
}
```

---

# Module 3: Conversations

---

## Create Conversation

### Endpoint

```http
POST /conversations
```

### Response

```json
{
  "success": true,
  "data": {
    "conversation_id": "123"
  }
}
```

---

## Get User Conversations

### Endpoint

```http
GET /conversations
```

### Response

```json
{
  "success": true,
  "data": []
}
```

---

## Get Conversation

### Endpoint

```http
GET /conversations/{conversation_id}
```

### Response

```json
{
  "success": true,
  "data": {}
}
```

---

## Delete Conversation

### Endpoint

```http
DELETE /conversations/{conversation_id}
```

### Response

```json
{
  "success": true
}
```

---

# Module 4: Chat System

---

## Send Message

### Endpoint

```http
POST /chat/message
```

### Request

```json
{
  "conversation_id": "123",
  "message": "Hello Dhiti"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "response": "Hello! How can I help you today?",
    "emotion": "neutral"
  }
}
```

---

## Get Messages

### Endpoint

```http
GET /chat/messages/{conversation_id}
```

### Response

```json
{
  "success": true,
  "data": []
}
```

---

# Module 5: Memory System

---

## Get User Memories

### Endpoint

```http
GET /memory
```

### Response

```json
{
  "success": true,
  "data": []
}
```

---

## Delete Memory

### Endpoint

```http
DELETE /memory/{memory_id}
```

### Response

```json
{
  "success": true
}
```

---

# Module 6: Emotion Detection

---

## Get Emotion History

### Endpoint

```http
GET /emotions
```

### Response

```json
{
  "success": true,
  "data": [
    {
      "emotion": "happy",
      "confidence": 0.92
    }
  ]
}
```

---

# Module 7: Document Management

---

## Upload Document

### Endpoint

```http
POST /documents/upload
```

### Content Type

```text
multipart/form-data
```

### Supported Formats

```text
pdf
docx
txt
csv
```

### Response

```json
{
  "success": true,
  "data": {
    "document_id": "123"
  }
}
```

---

## Get Documents

### Endpoint

```http
GET /documents
```

### Response

```json
{
  "success": true,
  "data": []
}
```

---

## Delete Document

### Endpoint

```http
DELETE /documents/{document_id}
```

### Response

```json
{
  "success": true
}
```

---

# Module 8: Document Chat (RAG)

---

## Ask Document Question

### Endpoint

```http
POST /documents/query
```

### Request

```json
{
  "document_id": "123",
  "question": "Summarize this document"
}
```

### Response

```json
{
  "success": true,
  "data": {
    "answer": "Generated answer"
  }
}
```

---

# Module 9: Settings

---

## Get User Settings

### Endpoint

```http
GET /settings
```

### Response

```json
{
  "success": true,
  "data": {
    "theme": "light",
    "language": "English"
  }
}
```

---

## Update Settings

### Endpoint

```http
PUT /settings
```

### Request

```json
{
  "theme": "dark",
  "language": "Hindi"
}
```

### Response

```json
{
  "success": true
}
```

---

# Authentication Protected Routes

Require JWT:

```text
/users/*
/conversations/*
/chat/*
/memory/*
/emotions/*
/documents/*
/settings/*
```

---

# MVP Endpoint Summary

Authentication

```text
POST   /auth/register
POST   /auth/login
POST   /auth/logout
```

Users

```text
GET    /users/me
PUT    /users/me
```

Conversations

```text
POST   /conversations
GET    /conversations
GET    /conversations/{id}
DELETE /conversations/{id}
```

Chat

```text
POST   /chat/message
GET    /chat/messages/{id}
```

Memory

```text
GET    /memory
DELETE /memory/{id}
```

Emotion

```text
GET    /emotions
```

Documents

```text
POST   /documents/upload
GET    /documents
DELETE /documents/{id}
POST   /documents/query
```

Settings

```text
GET    /settings
PUT    /settings
```

Total MVP Endpoints: 19
