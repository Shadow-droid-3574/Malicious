# Overview

This is a Telegram Bot Management System - a full-stack web application for configuring, managing, and monitoring Telegram bots. The system provides a comprehensive admin dashboard that allows users to configure bot settings, manage media files, compose and send messages, set up automated responses, manage users, and monitor bot activities through detailed logging.

The application is built as a modern full-stack solution with a React frontend and Express backend, designed to provide an intuitive interface for Telegram bot administration without requiring direct interaction with the Telegram Bot API.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript for type safety and modern development
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: Zustand for authentication state with persistence
- **Data Fetching**: TanStack Query (React Query) for server state management, caching, and synchronization
- **UI Framework**: Radix UI components with shadcn/ui design system for consistent, accessible interface
- **Styling**: Tailwind CSS with custom dark theme configuration and CSS variables for theming
- **Build Tool**: Vite for fast development and optimized production builds

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules for modern JavaScript features
- **API Design**: RESTful API architecture with structured route handlers
- **File Handling**: Multer middleware for media file uploads with 50MB size limit
- **Error Handling**: Centralized error handling middleware with proper HTTP status codes
- **Development**: Hot module replacement and middleware logging for development experience

## Data Storage Solutions
- **Database**: PostgreSQL with Neon serverless hosting for scalability
- **ORM**: Drizzle ORM for type-safe database operations and schema management
- **Schema**: Comprehensive database schema covering users, bot configurations, Telegram users, channels, media files, messages, automations, and activity logs
- **Migrations**: Drizzle Kit for database schema migrations and version control

## Authentication and Authorization
- **Strategy**: Simple username/password authentication with session persistence
- **State Management**: Zustand store with localStorage persistence for login state
- **Protection**: Route-level protection with redirect to login for unauthenticated users
- **User Types**: Support for different permission levels (user, admin) in the schema

## External Service Integrations
- **Telegram Bot API**: Direct integration for bot token validation, message sending, and media handling
- **File Storage**: Local file system storage for uploaded media with organized directory structure
- **Session Management**: PostgreSQL-based session storage using connect-pg-simple for production scalability

## Key Architectural Decisions

### Monorepo Structure
- **Problem**: Managing shared types and schemas between frontend and backend
- **Solution**: Unified TypeScript project with shared schema definitions in `/shared` directory
- **Benefits**: Type safety across the full stack, reduced duplication, easier maintenance

### Database-First Approach
- **Problem**: Ensuring data consistency and type safety across the application
- **Solution**: Drizzle ORM with schema-first design and automatic TypeScript type generation
- **Benefits**: Type-safe database operations, automatic migrations, clear data relationships

### Component Architecture
- **Problem**: Maintaining consistent UI across a complex admin interface
- **Solution**: Radix UI primitives with shadcn/ui design system and Tailwind CSS
- **Benefits**: Accessible components, consistent design language, rapid development

### State Management Strategy
- **Problem**: Managing both client and server state efficiently
- **Solution**: TanStack Query for server state, Zustand for client state
- **Benefits**: Automatic caching, background updates, optimistic updates, minimal boilerplate

### Development Experience
- **Problem**: Fast development iteration and debugging
- **Solution**: Vite for frontend, tsx for backend development, comprehensive TypeScript configuration
- **Benefits**: Hot module replacement, fast builds, type checking, excellent debugging experience