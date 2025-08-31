"""
Certificates Router Enterprise

API endpoints para gestão de certificados digitais A1/A3
Upload, validação, listagem e gestão segura
"""

from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Depends
from pydantic import BaseModel
from typing import Optional, List
import base64
import logging
from datetime import datetime, date

from app.core.certificate_manager import create_certificate_manager, CertificateManager
from app.models.certificate_models import (
    CertificateUploadResponse,
    CertificateInfo,
    CertificateListResponse,
    TokenInfo
)

router = APIRouter()
logger = logging.getLogger(__name__)

# Dependency para obter certificate manager
def get_certificate_manager() -> CertificateManager:
    return create_certificate_manager()

class CertificateUploadRequest(BaseModel):
    tenant_id: str
    certificate_data: str  # Base64 encoded .pfx
    password: str
    certificate_type: str  # 'A1' ou 'A3'

@router.post("/upload", response_model=CertificateUploadResponse)
async def upload_certificate(
    request: CertificateUploadRequest,
    cert_manager: CertificateManager = Depends(get_certificate_manager)
):
    """
    Upload e processamento de certificado A1/A3
    
    - **tenant_id**: ID do tenant proprietário
    - **certificate_data**: Dados do certificado .pfx em base64
    - **password**: Senha do certificado
    - **certificate_type**: Tipo do certificado ('A1' ou 'A3')
    """
    try:
        logger.info(f"Processing certificate upload for tenant {request.tenant_id}")
        
        # 1. Decodificar base64
        pfx_data = base64.b64decode(request.certificate_data)
        
        # 2. Criptografar e extrair informações
        encrypted_result = cert_manager.encrypt_certificate(pfx_data, request.password)
        cert_info = encrypted_result['certificate_info']
        
        # 3. Validar tipo do certificado
        if cert_info['type'] != request.certificate_type:
            raise ValueError(f"Tipo informado ({request.certificate_type}) não corresponde ao certificado ({cert_info['type']})")
        
        # 4. Verificar se certificado ainda é válido
        if not cert_manager.is_certificate_valid(cert_info['valid_until']):
            raise ValueError("Certificado expirado")
        
        # 5. TODO: Salvar no banco de dados
        # Por enquanto, retornar dados mock para validação
        
        response = CertificateUploadResponse(
            success=True,
            certificate_id=f"cert_{datetime.now().strftime('%Y%m%d%H%M%S')}",
            certificate_type=cert_info['type'],
            owner_cnpj=cert_info['owner_cnpj'],
            owner_name=cert_info['owner_name'],
            valid_until=cert_info['valid_until'],
            serial_number=cert_info['serial']
        )
        
        logger.info(f"Certificate uploaded successfully: {response.certificate_id}")
        
        return response
        
    except ValueError as e:
        logger.warning(f"Certificate validation error: {str(e)}")
        raise HTTPException(status_code=400, detail=str(e))
        
    except Exception as e:
        logger.error(f"Error uploading certificate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro interno: {str(e)}")

@router.get("/list/{tenant_id}", response_model=CertificateListResponse)
async def list_certificates(
    tenant_id: str,
    include_expired: bool = False
):
    """
    Listar certificados do tenant
    
    - **tenant_id**: ID do tenant
    - **include_expired**: Incluir certificados expirados
    """
    try:
        logger.info(f"Listing certificates for tenant {tenant_id}")
        
        # TODO: Implementar busca real no banco
        # Por enquanto, retornar dados mock
        
        mock_certificates = [
            CertificateInfo(
                id="cert_20250131001",
                type="A1",
                serial="123456789",
                owner_cnpj="11111111000111",
                owner_name="Clínica São João - Modelo",
                valid_from=date(2024, 1, 1),
                valid_until=date(2025, 12, 31),
                status="active",
                days_until_expiry=334,
                last_used_at=datetime.now(),
                usage_count=5
            )
        ]
        
        if not include_expired:
            mock_certificates = [
                cert for cert in mock_certificates 
                if cert.status == 'active' and cert.days_until_expiry > 0
            ]
        
        response = CertificateListResponse(
            certificates=mock_certificates,
            total_count=len(mock_certificates),
            active_count=len([c for c in mock_certificates if c.status == 'active']),
            expired_count=len([c for c in mock_certificates if c.status == 'expired'])
        )
        
        logger.info(f"Listed {response.total_count} certificates for tenant {tenant_id}")
        
        return response
        
    except Exception as e:
        logger.error(f"Error listing certificates: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao listar certificados: {str(e)}")

@router.post("/validate")
async def validate_certificate(
    tenant_id: str = Form(...),
    certificate_id: str = Form(...),
    password: str = Form(...),
    cert_manager: CertificateManager = Depends(get_certificate_manager)
):
    """
    Validar certificado e senha
    
    - **tenant_id**: ID do tenant
    - **certificate_id**: ID do certificado
    - **password**: Senha para validação
    """
    try:
        logger.info(f"Validating certificate {certificate_id} for tenant {tenant_id}")
        
        # TODO: Buscar certificado no banco e validar senha
        # Por enquanto, mock validation
        
        # Simular validação bem-sucedida
        is_valid = len(password) >= 4  # Mock validation
        
        if is_valid:
            return {
                "success": True,
                "message": "Certificado e senha válidos",
                "certificate_id": certificate_id
            }
        else:
            return {
                "success": False,
                "message": "Senha inválida",
                "certificate_id": certificate_id
            }
        
    except Exception as e:
        logger.error(f"Error validating certificate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro na validação: {str(e)}")

@router.get("/tokens", response_model=List[TokenInfo])
async def list_available_tokens():
    """
    Listar tokens A3 disponíveis no sistema
    """
    try:
        from app.core.certificate_manager import create_a3_token_manager
        
        token_manager = create_a3_token_manager()
        tokens = token_manager.list_available_tokens()
        
        return [
            TokenInfo(
                slot_id=token['slot_id'],
                label=token['label'],
                serial=token['serial'],
                manufacturer=token['manufacturer'],
                available=token['available']
            )
            for token in tokens
        ]
        
    except Exception as e:
        logger.error(f"Error listing tokens: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao listar tokens: {str(e)}")

@router.post("/test/{certificate_id}")
async def test_certificate(
    certificate_id: str,
    tenant_id: str = Form(...),
    municipality_code: str = Form(...),
    cert_manager: CertificateManager = Depends(get_certificate_manager)
):
    """
    Testar certificado com webservice do município
    
    - **certificate_id**: ID do certificado
    - **tenant_id**: ID do tenant
    - **municipality_code**: Código do município para teste
    """
    try:
        logger.info(f"Testing certificate {certificate_id} with municipality {municipality_code}")
        
        # TODO: Implementar teste real com webservice municipal
        # 1. Buscar certificado no banco
        # 2. Descriptografar certificado
        # 3. Fazer chamada de teste para webservice
        # 4. Validar resposta
        
        # Mock test result
        test_result = {
            "success": True,
            "message": "Certificado testado com sucesso",
            "municipality": municipality_code,
            "response_time_ms": 1500,
            "test_timestamp": datetime.now().isoformat()
        }
        
        logger.info(f"Certificate test completed: {certificate_id}")
        
        return test_result
        
    except Exception as e:
        logger.error(f"Error testing certificate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro no teste: {str(e)}")

@router.delete("/{certificate_id}")
async def delete_certificate(
    certificate_id: str,
    tenant_id: str
):
    """
    Remover certificado do tenant
    
    - **certificate_id**: ID do certificado
    - **tenant_id**: ID do tenant proprietário
    """
    try:
        logger.info(f"Deleting certificate {certificate_id} for tenant {tenant_id}")
        
        # TODO: Implementar remoção segura do banco
        # 1. Verificar ownership
        # 2. Atualizar status para 'revoked'
        # 3. Manter histórico para auditoria
        
        return {
            "success": True,
            "message": f"Certificado {certificate_id} removido com sucesso"
        }
        
    except Exception as e:
        logger.error(f"Error deleting certificate: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao remover certificado: {str(e)}")

@router.get("/expiring/{tenant_id}")
async def get_expiring_certificates(
    tenant_id: str,
    days_ahead: int = 30
):
    """
    Buscar certificados próximos do vencimento
    
    - **tenant_id**: ID do tenant
    - **days_ahead**: Dias para alertar antecipadamente (padrão: 30)
    """
    try:
        # TODO: Implementar busca de certificados próximos ao vencimento
        # Buscar certificados onde valid_until <= NOW() + INTERVAL 'days_ahead days'
        
        return {
            "tenant_id": tenant_id,
            "expiring_certificates": [],
            "alert_threshold_days": days_ahead,
            "total_expiring": 0
        }
        
    except Exception as e:
        logger.error(f"Error getting expiring certificates: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao buscar certificados: {str(e)}")
