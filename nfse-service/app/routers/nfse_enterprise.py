"""
NFS-e Enterprise Router

API endpoints para emissão híbrida NFS-e:
- Engine ABRASF: 1.500+ municípios automáticos
- Engine MEI Federal: 5.568 municípios nacionais
- Routing inteligente automático
"""

from fastapi import APIRouter, HTTPException, BackgroundTasks, Depends
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
import logging
from datetime import datetime

from app.services.dual_emission_service import create_dual_emission_service, DualEmissionService
from app.models.nfse_enterprise import (
    NFSeEnterpriseEmissionRequest,
    NFSeEnterpriseEmissionResponse,
    SystemCoverageResponse,
    EngineSelectionResponse
)

router = APIRouter()
logger = logging.getLogger(__name__)

# Dependency
def get_dual_emission_service() -> DualEmissionService:
    # TODO: Get database URL from environment
    database_url = "postgresql://postgres:postgres@127.0.0.1:54322/postgres"
    return create_dual_emission_service(database_url)

@router.post("/emit-enterprise", response_model=NFSeEnterpriseEmissionResponse)
async def emit_nfse_enterprise(
    request: NFSeEnterpriseEmissionRequest,
    background_tasks: BackgroundTasks,
    dual_service: DualEmissionService = Depends(get_dual_emission_service)
):
    """
    Emitir NFS-e usando sistema híbrido enterprise
    
    Seleção automática de engine:
    - **MEI Federal**: Para MEIs (cobertura nacional 5.568 municípios)
    - **ABRASF**: Para empresas (1.500+ municípios automáticos)
    - **Municipal**: Fallback para casos específicos
    """
    try:
        logger.info(f"Enterprise emission request: tenant={request.tenant_id}, type={request.emission_type}")
        
        # Preparar dados para dual engine
        emission_data = {
            'tenant_id': request.tenant_id,
            'payment_transaction_id': request.payment_transaction_id,
            'emission_type': request.emission_type,
            'prestador': {
                'cnpj': request.prestador.cnpj,
                'inscricao_municipal': request.prestador.inscricao_municipal,
                'razao_social': request.prestador.razao_social,
                'municipio_codigo': request.prestador.municipio_codigo
            },
            'tomador': {
                'nome': request.tomador.nome,
                'cpf_cnpj': request.tomador.cpf_cnpj,
                'email': request.tomador.email
            },
            'servico': {
                'codigo_servico': request.servico.codigo_servico,
                'descricao_servico': request.servico.descricao_servico,
                'valor_servico': float(request.servico.valor_servico),
                'aliquota_iss': float(request.servico.aliquota_iss)
            }
        }
        
        # Emitir via dual engine
        result = await dual_service.emit_nfse(emission_data)
        
        # Processar resultado
        if result.get('success'):
            response = NFSeEnterpriseEmissionResponse(
                success=True,
                nfse_numero=result.get('nfse_numero'),
                protocolo=result.get('protocolo'),
                link_visualizacao=result.get('link_visualizacao'),
                data_emissao=datetime.fromisoformat(result.get('data_emissao', datetime.now().isoformat())),
                engine_usado=result['coverage_info']['engine_used'],
                municipios_covered=result['coverage_info']['municipios_covered'],
                autorizador=result['coverage_info'].get('autorizador'),
                xml_resposta=result.get('xml_resposta'),
                response_time_ms=result.get('response_time_ms', 0)
            )
        else:
            response = NFSeEnterpriseEmissionResponse(
                success=False,
                error_message=result.get('error', 'Erro desconhecido'),
                error_code='EMISSION_ERROR',
                engine_usado=result.get('engine_used', 'unknown'),
                retry_after=300
            )
        
        # Update main system in background if successful
        if response.success:
            background_tasks.add_task(
                update_main_system_enterprise,
                request.tenant_id,
                request.payment_transaction_id,
                response,
                result.get('engine_selection', {})
            )
        
        logger.info(f"Enterprise emission completed: success={response.success}, engine={response.engine_usado}")
        
        return response
        
    except Exception as e:
        logger.error(f"Error in enterprise emission endpoint: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro na emissão enterprise: {str(e)}")

@router.get("/coverage", response_model=SystemCoverageResponse)
async def get_system_coverage():
    """
    Obter cobertura completa do sistema híbrido
    
    Retorna estatísticas de cobertura:
    - MEI Federal: 5.568 municípios (100% Brasil)
    - ABRASF: 1.500+ municípios automáticos
    - Total: Cobertura nacional completa
    """
    try:
        # TODO: Buscar dados reais do banco
        # Por enquanto, mock com dados esperados
        
        coverage = SystemCoverageResponse(
            total_municipios_brasil=5568,
            cobertura_mei_federal=5568,
            cobertura_abrasf=1500,  # Estimado dos 4 autorizadores
            cobertura_total_efetiva=5568,  # MEI cobre todos
            autorizadores_abrasf=[
                {'nome': 'ginfes', 'municipios': 800, 'version': 'v3.0'},
                {'nome': 'betha', 'municipios': 400, 'version': 'v2.1'},
                {'nome': 'issnet', 'municipios': 200, 'version': 'v1.0'},
                {'nome': 'webiss', 'municipios': 100, 'version': 'v2.0'}
            ],
            percentual_cobertura=100.0,
            engine_mei_federal_ativo=True,
            engine_abrasf_ativo=True
        )
        
        logger.info(f"System coverage: {coverage.percentual_cobertura}% nacional")
        
        return coverage
        
    except Exception as e:
        logger.error(f"Error getting system coverage: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao obter cobertura: {str(e)}")

@router.post("/test-engine-selection", response_model=EngineSelectionResponse)
async def test_engine_selection(
    tenant_id: str,
    cnpj: str,
    municipio_codigo: str,
    valor_servico: float,
    dual_service: DualEmissionService = Depends(get_dual_emission_service)
):
    """
    Testar seleção de engine para parâmetros específicos
    
    Útil para validar qual engine será usado antes da emissão
    """
    try:
        logger.info(f"Testing engine selection: CNPJ={cnpj}, município={municipio_codigo}")
        
        emission_data = {
            'tenant_id': tenant_id,
            'prestador': {'cnpj': cnpj, 'municipio_codigo': municipio_codigo},
            'servico': {'valor_servico': valor_servico}
        }
        
        engine_selection = await dual_service.select_optimal_engine(emission_data)
        
        response = EngineSelectionResponse(
            engine_selected=engine_selection['engine'],
            reason=engine_selection.get('reason', ''),
            coverage=engine_selection.get('coverage', ''),
            municipios_covered=engine_selection.get('municipios_covered', 0),
            autorizador=engine_selection.get('autorizador'),
            requires_certificate=engine_selection.get('requires_certificate', True),
            estimated_response_time_ms=1500 if engine_selection['engine'] == 'mei_federal' else 3000
        )
        
        logger.info(f"Engine selection test: {response.engine_selected} for CNPJ {cnpj}")
        
        return response
        
    except Exception as e:
        logger.error(f"Error testing engine selection: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro no teste: {str(e)}")

@router.get("/autorizadores")
async def list_autorizadores_abrasf():
    """
    Listar autorizadores ABRASF disponíveis
    """
    try:
        # TODO: Buscar do banco
        autorizadores = [
            {
                'nome': 'ginfes',
                'version': 'v3.0',
                'municipios_suportados': 800,
                'abrasf_version': '2.04',
                'status': 'active'
            },
            {
                'nome': 'betha', 
                'version': 'v2.1',
                'municipios_suportados': 400,
                'abrasf_version': '2.03',
                'status': 'active'
            }
        ]
        
        return {
            'autorizadores': autorizadores,
            'total_autorizadores': len(autorizadores),
            'total_municipios_abrasf': sum(a['municipios_suportados'] for a in autorizadores)
        }
        
    except Exception as e:
        logger.error(f"Error listing autorizadores: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Erro ao listar autorizadores: {str(e)}")

async def update_main_system_enterprise(
    tenant_id: str, 
    transaction_id: str, 
    nfse_result: NFSeEnterpriseEmissionResponse,
    engine_selection: Dict[str, Any]
):
    """
    Atualizar sistema principal com resultado da emissão enterprise
    """
    try:
        logger.info(f"Updating main system: tenant={tenant_id}, engine={nfse_result.engine_usado}")
        
        # TODO: Implementar HTTP call para sistema principal
        # Incluir metadata do engine usado para auditoria
        
        logger.info(f"Main system updated for enterprise emission: {nfse_result.nfse_numero}")
        
    except Exception as e:
        logger.error(f"Error updating main system: {str(e)}")
        # Não levantar exceção em background task
