# Spring AI Chatbot – Angular Frontend

An interactive AI-powered chatbot frontend built using **Angular 20**, integrated with a **Spring Boot + Spring AI backend** and powered by a locally hosted **Ollama LLM (Qwen 2.5 3B)**.

This application provides a simple conversational interface where users can ask questions about Java, Spring Boot, programming, and other technical topics.

## 🚀 Project Overview

The Angular frontend communicates with the Spring Boot backend through REST APIs. Each conversation receives a unique conversation ID, allowing the backend to maintain independent chat history using Spring AI ChatMemory.

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Angular 20 | Frontend framework |
| TypeScript | Application logic |
| HTML5 | UI structure |
| CSS3 | Styling |
| Angular HttpClient | Backend API communication |
| RxJS | Asynchronous API handling |
| Spring Boot | Backend application |
| Spring AI | AI integration |
| Ollama | Local LLM runtime |
| Qwen 2.5 3B | Language model |

## ✨ Features

- **Interactive Chat UI:** Clean and simple chatbot interface.
- **Real-time API Communication:** Communicates with the Spring Boot backend using Angular HttpClient.
- **New Chat:** Start a fresh conversation with a newly generated UUID.
- **Conversation Isolation:** Each conversation maintains a separate context using its unique conversation ID.
- **Chat Memory:** Supports conversational context through Spring AI ChatMemory.
- **Loading Indicator:** Displays a loading state while waiting for AI responses.
- **Error Handling:** Displays a friendly message when API requests fail.

## 🏗️ Application Architecture

```text
+---------------------------+
|       Angular 20 UI       |
|                           |
|  ChatComponent            |
|  ChatService              |
+-------------+-------------+
              |
              | HTTP POST
              v
+---------------------------+
|     Spring Boot Backend   |
|                           |
|  REST Controller          |
|  Chat Service             |
|  Spring AI ChatClient     |
|  ChatMemory               |
+-------------+-------------+
              |
              v
+---------------------------+
|       Ollama Runtime      |
|                           |
|       Qwen 2.5 3B         |
+---------------------------+
```

## 🔗 Backend API Integration

**Endpoint:**

```http
POST http://localhost:8080/api/chat/conversation
```

**Request:**

```json
{
  "conversationId": "unique-conversation-id",
  "message": "Explain HashMap in Java"
}
```

**Response:**

```json
{
  "reply": "HashMap is a key-value based data structure in Java..."
}
```

## ⚙️ Prerequisites

Before running the frontend, ensure you have:

- Node.js and npm
- Angular CLI 20
- Spring Boot backend running on port 8080
- Ollama installed with the Qwen 2.5 3B model

## 💻 Getting Started

### 1. Clone the repository

```bash
git clone <your-angular-repository-url>
```

### 2. Navigate to the project directory

```bash
cd <your-angular-project-folder>
```

### 3. Install dependencies

```bash
npm install
```

### 4. Start the Angular application

```bash
ng serve
```

### 5. Open in browser

```text
http://localhost:4200
```

Make sure the Spring Boot backend and Ollama are running before sending messages.


## 👨‍💻 Developer

Developed as a learning project to explore Angular, Spring Boot, Spring AI, Large Language Models (LLMs), and full-stack application development.

**Backend:** Spring Boot + Spring AI  
**Frontend:** Angular 20  
**AI Model:** Ollama – Qwen 2.5 3B

