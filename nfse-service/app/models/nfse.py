from pydantic import BaseModel, Field, validator
from typing import Optional, Dict, Any
from decimal import Decimal
from datetime import datetime

class PrestadorData(BaseModel):
    """Dados do prestador (clínica)"""
    cnpj: str = Field(..., description="CNPJ da clínica prestadora")
    inscricao_municipal: str = Field(..., description="Inscrição municipal")
    razao_social: str = Field(..., description="Razão social da clínica")
    nome_fantasia: Optional[str] = Field(None, description="Nome fantasia")
    endereco_completo: str = Field(..., description="Endereço completo")
    municipio_codigo: str = Field(..., description="Código do município")
    municipio_nome: str = Field(..., description="Nome do município")
    uf: str = Field(..., description="UF")
    cep: Optional[str] = Field(None, description="CEP")
    
    @validator('cnpj')
    def validate_cnpj(cls, v):
        # Remove formatting
        cnpj = ''.join(filter(str.isdigit, v))
        if len(cnpj) != 14:
            raise ValueError('CNPJ deve ter 14 dígitos')
        return cnpj

class TomadorData(BaseModel):
    """Dados do tomador (paciente)"""
    nome: str = Field(..., description="Nome do paciente")
    cpf_cnpj: str = Field(..., description="CPF ou CNPJ do paciente")
    email: str = Field(..., description="Email do paciente")
    endereco: str = Field(..., description="Endereço do paciente")
    municipio: str = Field(..., description="Município do paciente")
    
    @validator('cpf_cnpj')
    def validate_cpf_cnpj(cls, v):
        # Remove formatting
        doc = ''.join(filter(str.isdigit, v))
        if len(doc) not in [11, 14]:
            raise ValueError('CPF deve ter 11 dígitos ou CNPJ 14 dígitos')
        return doc

class ServicoData(BaseModel):
    """Dados do serviço prestado"""
    codigo_servico: str = Field(..., description="Código municipal do serviço")
    descricao_servico: str = Field(..., description="Descrição do serviço")
    valor_servico: Decimal = Field(..., description="Valor do serviço")
    aliquota_iss: Decimal = Field(..., description="Alíquota do ISS")
    iss_retido: bool = Field(False, description="ISS retido na fonte")
    
    @validator('valor_servico', 'aliquota_iss')
    def validate_positive_values(cls, v):
        if v <= 0:
            raise ValueError('Valores devem ser positivos')
        return v

class NFSeEmissionRequest(BaseModel):
    """Requisição para emissão de NFS-e"""
    tenant_id: str = Field(..., description="ID do tenant")
    payment_transaction_id: str = Field(..., description="ID da transação de pagamento")
    
    # Dados das entidades
    prestador: PrestadorData
    tomador: TomadorData
    servico: ServicoData
    
    # Configurações da nota
    serie: str = Field("1", description="Série da nota")
    numero_nota: Optional[str] = Field(None, description="Número da nota (auto se None)")
    data_emissao: Optional[datetime] = Field(None, description="Data de emissão (now se None)")
    
    class Config:
        json_encoders = {
            Decimal: lambda x: float(x)
        }

class NFSeEmissionResponse(BaseModel):
    """Resposta da emissão de NFS-e"""
    success: bool = Field(..., description="Se a emissão foi bem-sucedida")
    
    # Dados de sucesso
    nfse_numero: Optional[str] = Field(None, description="Número da NFS-e emitida")
    protocolo: Optional[str] = Field(None, description="Protocolo de controle")
    link_visualizacao: Optional[str] = Field(None, description="Link para visualizar a nota")
    data_emissao: Optional[datetime] = Field(None, description="Data/hora da emissão")
    
    # Dados técnicos
    xml_resposta: Optional[str] = Field(None, description="XML de resposta completo")
    hash_verificacao: Optional[str] = Field(None, description="Hash para verificação")
    
    # Dados de erro
    error_message: Optional[str] = Field(None, description="Mensagem de erro se falhou")
    error_code: Optional[str] = Field(None, description="Código de erro específico")
    retry_after: Optional[int] = Field(None, description="Segundos para tentar novamente")
    
    class Config:
        json_encoders = {
            datetime: lambda x: x.isoformat()
        }

class NFSeStatusRequest(BaseModel):
    """Requisição para consulta de status"""
    tenant_id: str
    nfse_numero: str
    municipio_codigo: str

class NFSeStatusResponse(BaseModel):
    """Resposta da consulta de status"""
    nfse_numero: str
    status: str  # 'emitida', 'cancelada', 'processando', 'erro'
    data_emissao: Optional[datetime] = None
    link_visualizacao: Optional[str] = None
    motivo_cancelamento: Optional[str] = None

class NFSeCancellationRequest(BaseModel):
    """Requisição para cancelamento de NFS-e"""
    tenant_id: str
    nfse_numero: str
    municipio_codigo: str
    motivo_cancelamento: str = Field(..., description="Motivo do cancelamento")

class NFSeCancellationResponse(BaseModel):
    """Resposta do cancelamento"""
    success: bool
    protocolo_cancelamento: Optional[str] = None
    data_cancelamento: Optional[datetime] = None
    error_message: Optional[str] = None

class HealthCheckResponse(BaseModel):
    """Resposta do health check"""
    status: str = "healthy"
    timestamp: datetime = Field(default_factory=datetime.now)
    version: str = "1.0.0"
    dependencies: Dict[str, str] = Field(default_factory=dict)
    uptime_seconds: Optional[float] = None

class MunicipalityInfo(BaseModel):
    """Informações de município suportado"""
    codigo: str
    nome: str
    uf: str
    supported: bool
    webservice_url: Optional[str] = None
    requires_certificate: bool = True
    max_retries: int = 3
