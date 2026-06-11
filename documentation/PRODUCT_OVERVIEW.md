# Product Overview

## What Dhiti Is

Dhiti is an MVP AI-powered document and knowledge assistant built for the B2World technical assignment. It combines authenticated chat, user-scoped conversation history, memory foundations, document upload, and retrieval-augmented answering into a single product experience.

Dhiti is not just a generic chatbot. Its purpose is to help users work with their own knowledge, documents, and ongoing context in a more grounded way.

## What Problem Dhiti Solves

Basic chatbots often:

- forget user context
- provide generic answers
- cannot work reliably with a user’s own files
- do not separate users and their histories safely

Dhiti addresses this by combining:

- user authentication
- conversation persistence
- long-term memory foundations
- uploaded-document retrieval
- grounded answering in document mode

## Current MVP Scope

The current MVP includes:

- user registration and login
- password encryption
- JWT authentication
- user-based conversation history
- AI chat using a local Ollama LLM
- structured prompt construction through the Ollama chat API
- prompt leakage prevention
- natural-response improvements
- long-term memory foundation
- memory acknowledgement for user facts
- document upload for PDF, DOCX, and TXT
- document mode
- RAG-based document answering
- Chroma-backed vector retrieval
- admin and system-status monitoring

## Main Features

- Authenticated multi-user chat
- Stored conversation threads
- Memory extraction and recall for useful user facts
- Emotion-aware response adjustment through lightweight rules
- Uploaded-document indexing and retrieval
- Grounded answers in selected-document mode
- Admin visibility into system health and basic platform activity

## Non-Goals in the Current MVP

- Full voice interaction
- Production-grade multilingual support
- Cloud-native deployment at scale
- Trained emotion-classification models
- Advanced analytics or BI dashboards
- Enterprise-grade workflow automation

## Target Users

- assignment reviewers
- students and learners
- users who want grounded Q&A over uploaded documents
- users who benefit from continuity across conversations

## How Dhiti Differs from a Basic Chatbot

Dhiti differs from a basic chatbot because it is designed around:

- document understanding rather than only open-ended chat
- user-specific memory instead of stateless conversation
- authenticated and separated user history
- grounded retrieval from uploaded files
- operational monitoring through admin endpoints

In short, Dhiti is an AI-powered document and knowledge assistant, not just a text generation interface.
