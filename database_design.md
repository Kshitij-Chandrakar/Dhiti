# DATABASE_DESIGN.md

# Dhiti Database Design

Version: 1.0

Database: MongoDB

Vector Database: ChromaDB

---

# Implementation Status Note (May 29, 2026)

Current implemented backend storage:

* MongoDB `users` collection is active.
* Additional collections in this document (`conversations`, `messages`, `memories`, `documents`, `emotions`) are planned design and may not exist yet in the running backend.
* ChromaDB sections are target architecture for upcoming RAG/memory modules.

---

# Purpose

This document defines the complete database architecture for the Dhiti MVP.

The database is responsible for:

* User management
* Authentication
* Conversation storage
* Long-term memory storage
* Emotion tracking
* Document management
* RAG integration

---

# Database Overview

## Primary Database

MongoDB

Purpose:

* User data
* Chat history
* Documents metadata
* Emotion history
* System settings

---

## Vector Database

ChromaDB

Purpose:

* User memory embeddings
* Document embeddings
* Semantic retrieval

---

# MongoDB Database

Database Name:

```text
dhiti_db
```

Collections:

```text
users
conversations
messages
memories
documents
emotions
```

---

# Collection 1: users

Purpose:

Store user account information.

Schema:

```json
{
  "_id": "ObjectId",

  "username": "string",

  "email": "string",

  "password_hash": "string",
  
  "refresh_token_hash": "string | null",

  "role": "user | admin",

  "created_at": "datetime",

  "updated_at": "datetime",

  "is_active": true
}
```

Authentication notes:

* Access token + refresh token architecture is active.
* Only hashed refresh tokens are stored in MongoDB (`refresh_token_hash`).
* Raw refresh tokens are never persisted.
* `refresh_token_hash` is optional and may be `null` before login or after logout.
* `role` defaults to `user`; allowed roles are `user` and `admin`.
* Schema is prepared for `POST /auth/refresh` and `POST /auth/logout`.

Indexes:

```text
email (unique)
username (unique)
```

---

# Collection 2: conversations

Purpose:

Store conversation sessions.

Schema:

```json
{
  "_id": "ObjectId",

  "user_id": "ObjectId",

  "title": "string",

  "created_at": "datetime",

  "updated_at": "datetime"
}
```

Example:

```json
{
  "title": "Interview Preparation"
}
```

Indexes:

```text
user_id
created_at
```

---

# Collection 3: messages

Purpose:

Store individual chat messages.

Schema:

```json
{
  "_id": "ObjectId",

  "conversation_id": "ObjectId",

  "user_id": "ObjectId",

  "role": "user | assistant",

  "content": "string",

  "emotion": "string",

  "timestamp": "datetime"
}
```

Example:

```json
{
  "role": "user",
  "content": "I am stressed today",
  "emotion": "anxious"
}
```

Indexes:

```text
conversation_id
user_id
timestamp
```

---

# Collection 4: memories

Purpose:

Store extracted long-term memories.

Schema:

```json
{
  "_id": "ObjectId",

  "user_id": "ObjectId",

  "memory_text": "string",

  "memory_type": "preference | interest | personal_fact",

  "created_at": "datetime",

  "importance_score": 0.95
}
```

Example:

```json
{
  "memory_text": "User's favorite programming language is Python",
  "memory_type": "preference"
}
```

Indexes:

```text
user_id
memory_type
```

---

# Collection 5: emotions

Purpose:

Track detected emotions over time.

Schema:

```json
{
  "_id": "ObjectId",

  "user_id": "ObjectId",

  "conversation_id": "ObjectId",

  "emotion": "string",

  "confidence": 0.95,

  "timestamp": "datetime"
}
```

Supported Emotions:

```text
happy
sad
angry
neutral
frustrated
excited
anxious
```

Indexes:

```text
user_id
timestamp
```

---

# Collection 6: documents

Purpose:

Store uploaded document metadata.

Actual files may be stored in local storage during MVP.

Schema:

```json
{
  "_id": "ObjectId",

  "user_id": "ObjectId",

  "filename": "string",

  "file_type": "pdf | docx | txt | csv",

  "file_path": "string",

  "upload_date": "datetime"
}
```

Indexes:

```text
user_id
upload_date
```

---

# ChromaDB Design

Purpose:

Semantic retrieval.

Collections:

```text
user_memories
document_chunks
```

---

# Chroma Collection: user_memories

Stores memory embeddings.

Metadata:

```json
{
  "user_id": "123",

  "memory_type": "preference"
}
```

Stored Example:

```text
Favorite language is Python.
```

---

# Chroma Collection: document_chunks

Stores RAG document chunks.

Metadata:

```json
{
  "user_id": "123",

  "document_id": "456",

  "chunk_number": 1
}
```

Stored Example:

```text
Document chunk text...
```

---

# Database Relationships

```text
User
│
├── Conversations
│     │
│     └── Messages
│
├── Memories
│
├── Emotions
│
└── Documents
```

---

# Data Flow

## Chat Flow

```text
User Message
↓
Emotion Detection
↓
Memory Retrieval
↓
Context Building
↓
AI Response
↓
Store Message
↓
Store Emotion
```

---

## Document Chat Flow

```text
Document Upload
↓
Chunking
↓
Embedding Generation
↓
Store in ChromaDB
↓
User Question
↓
Semantic Retrieval
↓
LLM Response
```

---

# MVP Database Summary

MongoDB Collections

```text
users
conversations
messages
memories
emotions
documents
```

ChromaDB Collections

```text
user_memories
document_chunks
```

This schema fully supports the Dhiti MVP requirements:

* Authentication
* User Management
* Human-like Conversations
* Long-Term Memory
* Emotion Detection
* Document Chat (RAG)
* Multi-user Support

```
```
