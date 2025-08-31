from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import logging
import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="VittaSystem NFS-e Service",
    description="Microserviço para emissão de NFS-e multi-municípios",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS middleware for integration with main system
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://vittasystem.com"],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["*"],
)

# Import routers
from app.routers import nfse, health, certificates, nfse_enterprise

# Include routers
app.include_router(health.router, prefix="/health", tags=["health"])
app.include_router(nfse.router, prefix="/api/nfse", tags=["nfse"])  # Backward compatibility
app.include_router(nfse_enterprise.router, prefix="/api/nfse-enterprise", tags=["nfse-enterprise"])
app.include_router(certificates.router, prefix="/api/certificates", tags=["certificates"])

@app.get("/")
async def root():
    """Root endpoint with service information"""
    return {
        "service": "VittaSystem NFS-e Service",
        "version": "1.0.0",
        "status": "running",
        "docs": "/docs",
        "health": "/health"
    }

@app.on_event("startup")
async def startup_event():
    """Initialize service on startup"""
    logger.info("🚀 VittaSystem NFS-e Service starting up...")
    
    # Validate critical environment variables
    required_vars = ["DATABASE_URL"]
    missing_vars = [var for var in required_vars if not os.getenv(var)]
    
    if missing_vars:
        logger.error(f"Missing required environment variables: {missing_vars}")
        raise Exception(f"Missing environment variables: {missing_vars}")
    
    logger.info("✅ NFS-e Service initialized successfully")

@app.on_event("shutdown")
async def shutdown_event():
    """Cleanup on shutdown"""
    logger.info("🔄 NFS-e Service shutting down...")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "main:app",
        host="0.0.0.0",
        port=int(os.getenv("PORT", "8001")),
        reload=True if os.getenv("ENVIRONMENT") == "development" else False
    )
