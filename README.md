# NewsWise AI

NewsWise AI is an AI-powered News Article Topic Classifier. It features a robust FastAPI backend for text classification and a premium, modern React frontend with a "Deep Space" dark theme.

## Features

-   **Topic Classification**: Uses a fine-tuned Hugging Face transformer model to classify news articles into categories.
-   **Premium UI**: A "Deep Space" themed interface with glassmorphism, neon accents, and smooth animations.
-   **User Authentication**: Secure login and registration system using JWT.
-   **Feedback Loop**: Allows users to provide feedback on predictions to improve the model over time.
-   **Retraining**: Admin capability to trigger model retraining based on collected feedback.

## Tech Stack

-   **Backend**: Python, FastAPI, SQLModel, AsyncPG, PyTorch, Transformers.
-   **Frontend**: React, Vite, CSS Modules (Custom Design System).
-   **Database**: PostgreSQL.
-   **Infrastructure**: Docker, Docker Compose.

## Prerequisites

-   **Docker**: For running the PostgreSQL database.
-   **Node.js & npm**: For running the frontend.
-   **Python 3.14+ & uv**: For running the backend (uv is recommended for fast dependency management).

## Quick Start

### 1. Start the Database

The project uses a Dockerized PostgreSQL database.

```bash
docker compose up -d
```

### 2. Run the Backend

Navigate to the project root and install dependencies/run the server using `uv`.

```bash
# Install dependencies
uv sync

# Run the server
uv run uvicorn app.main:app --reload
```

The backend API will be available at `http://localhost:8000`.
API Documentation: `http://localhost:8000/docs`.

### 3. Run the Frontend

Navigate to the `frontend` directory.

```bash
cd frontend

# Install dependencies
npm install

# Run the development server
npm run dev
```

The frontend will be available at `http://localhost:5173`.

## Troubleshooting

-   **Authentication Error (400/401)**: If you see an authentication error or a 400 Bad Request on login, it might be a CORS issue if your frontend is running on a non-standard port. The backend is configured to allow all origins (`*`) in development mode to prevent this.
-   **Database Connection Failed**: Ensure Docker is running and the container is up (`docker ps`). If `docker-compose` fails, try `docker compose` (without the hyphen).
