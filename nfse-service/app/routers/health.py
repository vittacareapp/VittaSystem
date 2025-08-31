from fastapi import APIRouter
from app.models.nfse import HealthCheckResponse
import time
import psutil
import os
from datetime import datetime

router = APIRouter()

# Track startup time for uptime calculation
startup_time = time.time()

@router.get("/", response_model=HealthCheckResponse)
async def health_check():
    """
    Health check endpoint for monitoring
    """
    current_time = time.time()
    uptime = current_time - startup_time
    
    # Check dependencies
    dependencies = {}
    
    # Check database connection
    try:
        # TODO: Implement database health check
        dependencies["database"] = "connected"
    except Exception:
        dependencies["database"] = "disconnected"
    
    # Check nfselib availability
    try:
        import nfselib
        dependencies["nfselib"] = "available"
    except ImportError:
        dependencies["nfselib"] = "unavailable"
    
    # Check system resources
    try:
        memory_usage = psutil.virtual_memory().percent
        cpu_usage = psutil.cpu_percent()
        dependencies["memory"] = f"{memory_usage:.1f}%"
        dependencies["cpu"] = f"{cpu_usage:.1f}%"
    except Exception:
        dependencies["system"] = "unavailable"
    
    return HealthCheckResponse(
        status="healthy",
        timestamp=datetime.now(),
        version="1.0.0",
        dependencies=dependencies,
        uptime_seconds=uptime
    )

@router.get("/ready")
async def readiness_check():
    """
    Readiness check for Kubernetes/Docker health checks
    """
    # Check if service can handle requests
    try:
        # TODO: Implement readiness checks (database, external APIs, etc.)
        return {"status": "ready", "timestamp": datetime.now()}
    except Exception as e:
        return {"status": "not_ready", "error": str(e), "timestamp": datetime.now()}

@router.get("/live")
async def liveness_check():
    """
    Liveness check for Kubernetes/Docker health checks
    """
    return {"status": "alive", "timestamp": datetime.now()}
