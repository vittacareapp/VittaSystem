from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from app.models.nfse import (
    NFSeEmissionRequest, 
    NFSeEmissionResponse,
    NFSeStatusRequest,
    NFSeStatusResponse,
    NFSeCancellationRequest,
    NFSeCancellationResponse,
    MunicipalityInfo
)
from app.services.nfse_service import NFSeService
import logging

router = APIRouter()
logger = logging.getLogger(__name__)

# Dependency to get NFSe service
def get_nfse_service():
    return NFSeService()

@router.post("/emit", response_model=NFSeEmissionResponse)
async def emit_nfse(
    request: NFSeEmissionRequest,
    background_tasks: BackgroundTasks,
    nfse_service: NFSeService = Depends(get_nfse_service)
):
    """
    Emitir NFS-e para um serviço prestado
    
    - **tenant_id**: ID do tenant no sistema principal
    - **payment_transaction_id**: ID da transação de pagamento que gerou a nota
    - **prestador**: Dados da clínica prestadora
    - **tomador**: Dados do paciente (tomador do serviço)
    - **servico**: Dados do serviço prestado
    """
    try:
        logger.info(f"Emitting NFS-e for tenant {request.tenant_id}, payment {request.payment_transaction_id}")
        
        # Emit NFSe
        result = await nfse_service.emit_nfse(request)
        
        # Update main system in background if successful
        if result.success:
            background_tasks.add_task(
                update_main_system,
                request.tenant_id,
                request.payment_transaction_id,
                result
            )
        
        logger.info(f"NFS-e emission completed: success={result.success}, number={result.nfse_numero}")
        
        return result
        
    except Exception as e:
        logger.error(f"Error emitting NFS-e: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao emitir NFS-e: {str(e)}")

@router.get("/status", response_model=NFSeStatusResponse)
async def get_nfse_status(
    tenant_id: str,
    nfse_numero: str,
    municipio_codigo: str,
    nfse_service: NFSeService = Depends(get_nfse_service)
):
    """
    Consultar status de uma NFS-e emitida
    """
    try:
        logger.info(f"Checking NFS-e status: {nfse_numero} for tenant {tenant_id}")
        
        request = NFSeStatusRequest(
            tenant_id=tenant_id,
            nfse_numero=nfse_numero,
            municipio_codigo=municipio_codigo
        )
        
        result = await nfse_service.check_nfse_status(request)
        
        return result
        
    except Exception as e:
        logger.error(f"Error checking NFS-e status: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao consultar status: {str(e)}")

@router.post("/cancel", response_model=NFSeCancellationResponse)
async def cancel_nfse(
    request: NFSeCancellationRequest,
    nfse_service: NFSeService = Depends(get_nfse_service)
):
    """
    Cancelar uma NFS-e emitida
    """
    try:
        logger.info(f"Cancelling NFS-e {request.nfse_numero} for tenant {request.tenant_id}")
        
        result = await nfse_service.cancel_nfse(request)
        
        return result
        
    except Exception as e:
        logger.error(f"Error cancelling NFS-e: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao cancelar NFS-e: {str(e)}")

@router.get("/municipalities", response_model=list[MunicipalityInfo])
async def get_supported_municipalities():
    """
    Listar municípios suportados pela nfselib
    """
    try:
        # TODO: Implement municipality listing from nfselib
        supported_municipalities = [
            MunicipalityInfo(
                codigo="3550308",
                nome="São Paulo",
                uf="SP",
                supported=True,
                webservice_url="https://nfe.prefeitura.sp.gov.br/ws/lotenfe.asmx",
                requires_certificate=True,
                max_retries=3
            ),
            MunicipalityInfo(
                codigo="3304557",
                nome="Rio de Janeiro",
                uf="RJ",
                supported=True,
                webservice_url="https://notacarioca.rio.gov.br/WSNacional/nfse.asmx",
                requires_certificate=True,
                max_retries=3
            ),
            MunicipalityInfo(
                codigo="4106902",
                nome="Curitiba",
                uf="PR",
                supported=True,
                webservice_url="https://isscuritiba.curitiba.pr.gov.br/Iss.NfseWebService/nfsews.asmx",
                requires_certificate=True,
                max_retries=3
            )
        ]
        
        return supported_municipalities
        
    except Exception as e:
        logger.error(f"Error listing municipalities: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao listar municípios: {str(e)}")

async def update_main_system(tenant_id: str, transaction_id: str, nfse_result: NFSeEmissionResponse):
    """
    Atualizar sistema principal com resultado da NFS-e
    Background task to update main system
    """
    try:
        # TODO: Implement HTTP call to main system API
        # This will update the nfse_emissions table with the result
        
        logger.info(f"Updating main system: tenant={tenant_id}, transaction={transaction_id}")
        
        # For now, just log the action
        logger.info(f"Main system update completed for NFSe {nfse_result.nfse_numero}")
        
    except Exception as e:
        logger.error(f"Error updating main system: {str(e)}")
        # Don't raise exception in background task
