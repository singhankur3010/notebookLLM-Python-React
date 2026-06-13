from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
from app.routes import upload, query, visuals
import logging

# Configure Logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifecycle events for the FastAPI application."""
    # Initialize SQLite database tables
    from app.database import engine, Base
    import app.models # Ensure models are loaded
    Base.metadata.create_all(bind=engine)
    logger.info("SQLite database initialized.")

    # Trigger database connection establish message on startup
    from app.services.pinecone_db import _get_index
    try:
        _get_index()
    except Exception as e:
        logger.error(f"Failed to connect to Pinecone on startup: {e}")
    yield

app = FastAPI(
    title="NotebookLM AI Microservice",
    description="""
    A production-ready AI microservice that replicates core features of Google NotebookLM.
    
    Features:
    * **Document Upload**: PDF parsing, semantic chunking, and vector storage.
    * **RAG Q&A**: Context-grounded questioning using OpenAI embeddings and Google Gemini.
    * **Visual Generation**: Structured JSON for Infographics and Mindmaps.
    """,
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Adjust this in production, e.g., ["http://localhost:5173"]
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include Routers
app.include_router(upload.router)
app.include_router(query.router)
app.include_router(visuals.router)
from app.routes import features
app.include_router(features.router)

@app.middleware("http")
async def global_exception_middleware(request: Request, call_next):
    """
    Middleware to catch unhandled exceptions and return JSON responses.
    """
    try:
        response = await call_next(request)
        return response
    except Exception as e:
        logger.error(f"Global exception: {str(e)}")
        return JSONResponse(
            status_code=500,
            content={"detail": "Internal server error. Please try again later."}
        )

@app.get("/")
async def root():
    """
    Health check endpoint.
    """
    return {"status": "online", "service": "NotebookLM Clone API"}
