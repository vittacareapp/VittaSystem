import logging
from typing import Optional
from datetime import datetime
import hashlib
import uuid

from app.models.nfse import (
    NFSeEmissionRequest, 
    NFSeEmissionResponse,
    NFSeStatusRequest,
    NFSeStatusResponse,
    NFSeCancellationRequest,
    NFSeCancellationResponse
)

logger = logging.getLogger(__name__)

class NFSeService:
    """
    Serviço principal para emissão de NFS-e usando nfselib
    """
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    async def emit_nfse(self, request: NFSeEmissionRequest) -> NFSeEmissionResponse:
        """
        Emitir NFS-e para um serviço prestado
        """
        try:
            self.logger.info(f"Starting NFS-e emission for tenant {request.tenant_id}")
            
            # 1. Validar dados obrigatórios
            await self._validate_emission_data(request)
            
            # 2. Carregar configuração do município
            municipality_config = await self._get_municipality_config(
                request.prestador.municipio_codigo
            )
            
            # 3. Carregar certificado digital
            certificate_data = await self._load_certificate(request.tenant_id)
            
            # 4. Preparar dados para nfselib
            nfse_data = self._prepare_nfse_data(request)
            
            # 5. Emitir via nfselib
            emission_result = await self._emit_via_nfselib(
                municipality_config, 
                certificate_data, 
                nfse_data
            )
            
            # 6. Processar resultado
            if emission_result.get('success', False):
                response = NFSeEmissionResponse(
                    success=True,
                    nfse_numero=emission_result.get('numero'),
                    protocolo=emission_result.get('protocolo'),
                    link_visualizacao=emission_result.get('link'),
                    data_emissao=datetime.now(),
                    xml_resposta=emission_result.get('xml'),
                    hash_verificacao=self._generate_verification_hash(emission_result)
                )
                
                self.logger.info(f"NFS-e emitted successfully: {response.nfse_numero}")
            else:
                response = NFSeEmissionResponse(
                    success=False,
                    error_message=emission_result.get('error', 'Erro desconhecido'),
                    error_code=emission_result.get('error_code', 'UNKNOWN'),
                    retry_after=300  # 5 minutos
                )
                
                self.logger.error(f"NFS-e emission failed: {response.error_message}")
            
            return response
            
        except Exception as e:
            self.logger.error(f"Error in emit_nfse: {str(e)}")
            return NFSeEmissionResponse(
                success=False,
                error_message=str(e),
                error_code="INTERNAL_ERROR",
                retry_after=600  # 10 minutos para erro interno
            )
    
    async def check_nfse_status(self, request: NFSeStatusRequest) -> NFSeStatusResponse:
        """
        Consultar status de uma NFS-e
        """
        try:
            self.logger.info(f"Checking status for NFS-e {request.nfse_numero}")
            
            # TODO: Implement status check via nfselib
            # For now, return mock data
            
            return NFSeStatusResponse(
                nfse_numero=request.nfse_numero,
                status="emitida",
                data_emissao=datetime.now(),
                link_visualizacao=f"https://nfse.mock.gov.br/view/{request.nfse_numero}"
            )
            
        except Exception as e:
            self.logger.error(f"Error checking NFS-e status: {str(e)}")
            raise Exception(f"Erro ao consultar status: {str(e)}")
    
    async def cancel_nfse(self, request: NFSeCancellationRequest) -> NFSeCancellationResponse:
        """
        Cancelar uma NFS-e emitida
        """
        try:
            self.logger.info(f"Cancelling NFS-e {request.nfse_numero}")
            
            # TODO: Implement cancellation via nfselib
            # For now, return mock success
            
            return NFSeCancellationResponse(
                success=True,
                protocolo_cancelamento=str(uuid.uuid4()),
                data_cancelamento=datetime.now()
            )
            
        except Exception as e:
            self.logger.error(f"Error cancelling NFS-e: {str(e)}")
            return NFSeCancellationResponse(
                success=False,
                error_message=str(e)
            )
    
    async def _validate_emission_data(self, request: NFSeEmissionRequest):
        """
        Validar dados obrigatórios para emissão
        """
        # Validar CNPJ prestador
        if len(request.prestador.cnpj) != 14:
            raise ValueError("CNPJ do prestador deve ter 14 dígitos")
        
        # Validar valor do serviço
        if request.servico.valor_servico <= 0:
            raise ValueError("Valor do serviço deve ser positivo")
        
        # Validar alíquota ISS
        if not (0 <= request.servico.aliquota_iss <= 20):
            raise ValueError("Alíquota ISS deve estar entre 0% e 20%")
    
    async def _get_municipality_config(self, municipio_codigo: str) -> dict:
        """
        Carregar configuração do município
        """
        # Configurações dos municípios suportados
        configs = {
            '3550308': {  # São Paulo
                'name': 'sao_paulo',
                'webservice_url': 'https://nfe.prefeitura.sp.gov.br/ws/lotenfe.asmx',
                'requires_certificate': True,
                'max_retries': 3
            },
            '3304557': {  # Rio de Janeiro
                'name': 'rio_janeiro', 
                'webservice_url': 'https://notacarioca.rio.gov.br/WSNacional/nfse.asmx',
                'requires_certificate': True,
                'max_retries': 3
            },
            '4106902': {  # Curitiba
                'name': 'curitiba',
                'webservice_url': 'https://isscuritiba.curitiba.pr.gov.br/Iss.NfseWebService/nfsews.asmx',
                'requires_certificate': True,
                'max_retries': 3
            }
        }
        
        config = configs.get(municipio_codigo)
        if not config:
            raise ValueError(f"Município {municipio_codigo} não suportado")
        
        return config
    
    async def _load_certificate(self, tenant_id: str) -> dict:
        """
        Carregar certificado digital do tenant
        """
        try:
            # TODO: Implement certificate loading from main database
            # For now, return mock certificate data
            
            return {
                'path': '/tmp/certificate.pfx',
                'password': 'certificate_password',
                'expires_at': '2025-12-31'
            }
            
        except Exception as e:
            self.logger.error(f"Error loading certificate for tenant {tenant_id}: {str(e)}")
            raise ValueError(f"Certificado digital não encontrado para tenant {tenant_id}")
    
    def _prepare_nfse_data(self, request: NFSeEmissionRequest) -> dict:
        """
        Preparar dados no formato esperado pela nfselib
        """
        return {
            'prestador': {
                'cnpj': request.prestador.cnpj,
                'inscricao_municipal': request.prestador.inscricao_municipal,
                'razao_social': request.prestador.razao_social,
                'nome_fantasia': request.prestador.nome_fantasia,
                'endereco': {
                    'logradouro': request.prestador.endereco_completo,
                    'municipio': request.prestador.municipio_nome,
                    'uf': request.prestador.uf,
                    'cep': request.prestador.cep
                }
            },
            'tomador': {
                'nome': request.tomador.nome,
                'cpf_cnpj': request.tomador.cpf_cnpj,
                'email': request.tomador.email,
                'endereco': request.tomador.endereco,
                'municipio': request.tomador.municipio
            },
            'servico': {
                'codigo': request.servico.codigo_servico,
                'descricao': request.servico.descricao_servico,
                'valor': float(request.servico.valor_servico),
                'aliquota_iss': float(request.servico.aliquota_iss),
                'iss_retido': request.servico.iss_retido
            },
            'metadata': {
                'serie': request.serie,
                'numero': request.numero_nota,
                'data_emissao': request.data_emissao or datetime.now(),
                'tenant_id': request.tenant_id,
                'payment_transaction_id': request.payment_transaction_id
            }
        }
    
    async def _emit_via_nfselib(self, municipality_config: dict, certificate_data: dict, nfse_data: dict) -> dict:
        """
        Emitir NFS-e usando nfselib
        """
        try:
            # TODO: Implement actual nfselib integration
            # For now, return mock success response
            
            self.logger.info(f"Emitting NFS-e via nfselib for municipality {municipality_config['name']}")
            
            # Mock successful emission
            mock_response = {
                'success': True,
                'numero': f"NFS{datetime.now().strftime('%Y%m%d%H%M%S')}",
                'protocolo': str(uuid.uuid4()),
                'link': f"https://nfse.mock.gov.br/view/NFS{datetime.now().strftime('%Y%m%d%H%M%S')}",
                'xml': f"<?xml version='1.0'?><nfse><numero>NFS{datetime.now().strftime('%Y%m%d%H%M%S')}</numero></nfse>",
                'data_emissao': datetime.now().isoformat()
            }
            
            self.logger.info(f"Mock NFS-e emitted: {mock_response['numero']}")
            
            return mock_response
            
        except Exception as e:
            self.logger.error(f"Error in nfselib emission: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'error_code': 'NFSELIB_ERROR'
            }
    
    def _generate_verification_hash(self, emission_result: dict) -> str:
        """
        Gerar hash de verificação para a NFS-e
        """
        try:
            hash_data = f"{emission_result.get('numero', '')}{emission_result.get('protocolo', '')}"
            return hashlib.sha256(hash_data.encode()).hexdigest()
        except Exception:
            return str(uuid.uuid4())
