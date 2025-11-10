# Incident Management System UI

A responsive React application for managing and displaying airport incidents. Built with React 19, Vite, and SCSS, this application provides an incident dashboard with priority-based sorting and responsive design.

## Tech Stack

- **Frontend Framework**: React 19.1.1
- **Build Tool**: Vite 7.1.7
- **Styling**: SCSS (SASS Embedded)
- **Testing**: Vitest, React Testing Library
- **Containerization**: Docker (Node 18 + Nginx Alpine)

## Getting Started

### Prerequisites

- Node.js 18 or higher
- npm or yarn

### Installation

```bash
# Install dependencies
npm install
```

### Development

```bash
# Start development server (runs on http://localhost:5173)
npm run dev
```

### Testing

```bash
# Run tests in watch mode
npm run test

# Run tests with interactive UI
npm run test:ui
```

## Docker Deployment

The application includes a multi-stage Dockerfile for production deployment:

```bash
# Build Docker image
docker build -t incident-management .

# Run container
docker run -p 80:80 incident-management
```

The application will be available at `http://localhost`.

## Component Architecture

- **App.jsx**: Root component managing the application layout
- **IncidentTable**: Main component for displaying incidents with responsive behavior
- **PriorityIcon**: Reusable component for rendering priority-specific SVG icons
- **useIncidents**: Custom hook encapsulating API fetching logic
- **incidentUtils**: Utility functions for data transformation and sorting