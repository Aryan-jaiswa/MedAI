# MedAI - Smart Healthcare Assistant

## Overview

MedAI is a comprehensive AI-powered healthcare assistant application built with a modern full-stack architecture. The application enables users to upload and analyze medical reports, interact with an AI chatbot for health-related questions, receive personalized health suggestions, and facilitate communication with healthcare providers. It combines document analysis, natural language processing, and intelligent health recommendations to provide a simplified, user-friendly healthcare management experience.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
The client-side is built using React with TypeScript and follows a component-based architecture:

- **Framework**: React 18 with TypeScript for type safety
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: React Query (TanStack Query) for server state management and local React state for UI state
- **UI Framework**: Radix UI components with custom styling using Tailwind CSS and shadcn/ui design system
- **Build Tool**: Vite for fast development and optimized production builds
- **Styling**: Tailwind CSS with CSS variables for theming and design tokens

The frontend follows a page-based architecture with dedicated routes for dashboard, reports, chat, suggestions, and doctor communication. Components are organized in a hierarchical structure with reusable UI components, layout components, and page-specific components.

### Backend Architecture
The server-side uses Express.js with TypeScript in an ESM module setup:

- **Framework**: Express.js with TypeScript for API development
- **File Upload**: Multer middleware for handling medical report uploads (PDF, JPEG, PNG up to 10MB)
- **Storage Layer**: Abstracted storage interface with in-memory implementation (designed for future database integration)
- **API Design**: RESTful endpoints for medical reports, chat messages, health suggestions, and doctor communications
- **Error Handling**: Centralized error handling middleware with structured error responses

The backend implements a repository pattern through the IStorage interface, making it easy to swap storage implementations. The current MemStorage provides in-memory data persistence for development.

### Data Storage Solutions
The application uses a dual approach to data persistence:

- **Development Storage**: In-memory storage using Map structures for rapid prototyping
- **Production-Ready Schema**: Drizzle ORM with PostgreSQL schema definitions ready for deployment
- **Database Integration**: Configured for Neon Database (serverless PostgreSQL) with connection pooling
- **Migration System**: Drizzle Kit for database schema migrations and management

The schema includes tables for users, medical reports, chat messages, health suggestions, and doctor communications with proper relationships and data types.

### Authentication and Authorization
Currently implements a simplified user model with a default user system:

- **User Management**: Basic user schema with username, password, email, and language preferences
- **Session Handling**: Designed for session-based authentication (implementation pending)
- **Authorization**: Role-based access control ready for implementation
- **Security**: Input validation using Zod schemas and secure file upload restrictions

### External Service Integrations

#### Google Gemini AI Integration
The core AI functionality is powered by Google's Gemini AI:

- **Medical Report Analysis**: Processes uploaded medical documents to extract key findings and simplify medical terminology
- **Conversational AI**: Provides health-related question answering and medical guidance
- **Health Suggestions**: Generates personalized health recommendations based on user data
- **Content Translation**: Multi-language support for medical content
- **Doctor Summaries**: Creates professional summaries of patient interactions for healthcare providers

The Gemini integration includes structured prompts for medical analysis, JSON response formatting, and error handling for API limitations.

#### File Processing Services
- **Document Analysis**: OCR and text extraction from PDF and image files
- **Content Parsing**: Medical terminology extraction and categorization
- **Data Sanitization**: Input validation and security scanning for uploaded files

#### Internationalization (i18n)
- **Multi-language Support**: English, Spanish, French, German, and other major languages
- **Voice Recognition**: Language-specific speech recognition and synthesis
- **Content Localization**: Medical terminology and UI translations

### Development and Deployment Configuration
- **Development Server**: Vite dev server with HMR and Replit-specific plugins
- **Build Process**: Separate client and server builds with optimized bundling
- **Environment Management**: Environment variable configuration for API keys and database connections
- **Code Quality**: TypeScript strict mode, ESLint configuration, and component testing setup
- **Deployment**: Configured for both development (Replit) and production deployment scenarios

The architecture emphasizes modularity, type safety, and scalability while maintaining a clear separation of concerns between client and server responsibilities.