"""
NFS-e Enterprise Models

Modelos Pydantic para sistema híbrido PyNFe 0.6.0 ABRASF + MEI Federal
Suporte a routing inteligente e cobertura nacional completa
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List, Dict, Any
from decimal import Decimal
from datetime import datetime

class PrestadorEnterpriseData(BaseModel):
    """Dados do prestador para sistema enterprise"""
    cnpj: str = Field(..., description="CNPJ da clínica prestadora")
    inscricao_municipal: str = Field(..., description="Inscrição municipal")
    razao_social: str = Field(..., description="Razão social da clínica")
    nome_fantasia: Optional[str] = Field(None, description="Nome fantasia")
    endereco_completo: str = Field(..., description="Endereço completo")
    municipio_codigo: str = Field(..., description="Código IBGE do município")
    municipio_nome: str = Field(..., description="Nome do município")
    uf: str = Field(..., description="UF")
    cep: Optional[str] = Field(None, description="CEP")
    
    @validator('cnpj')
    def validate_cnpj(cls, v):
        cnpj = ''.join(filter(str.isdigit, v))
        if len(cnpj) != 14:
            raise ValueError('CNPJ deve ter 14 dígitos')
        return cnpj

class TomadorEnterpriseData(BaseModel):
    """Dados do tomador para sistema enterprise"""
    nome: str = Field(..., description="Nome do paciente")
    cpf_cnpj: str = Field(..., description="CPF ou CNPJ do paciente")
    email: str = Field(..., description="Email do paciente")
    endereco: str = Field(..., description="Endereço do paciente")
    municipio: str = Field(..., description="Município do paciente")
    
    @validator('cpf_cnpj')
    def validate_cpf_cnpj(cls, v):
        doc = ''.join(filter(str.isdigit, v))
        if len(doc) not in [11, 14]:
            raise ValueError('CPF deve ter 11 dígitos ou CNPJ 14 dígitos')
        return doc

class ServicoEnterpriseData(BaseModel):
    """Dados do serviço para sistema enterprise"""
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

class NFSeEnterpriseEmissionRequest(BaseModel):
    """Requisição para emissão NFS-e enterprise"""
    tenant_id: str = Field(..., description="ID do tenant")
    payment_transaction_id: str = Field(..., description="ID da transação de pagamento")
    
    # Dados das entidades
    prestador: PrestadorEnterpriseData
    tomador: TomadorEnterpriseData
    servico: ServicoEnterpriseData
    
    # Configurações específicas enterprise
    emission_type: str = Field("auto", description="Tipo de emissão: auto, mei_federal, abrasf, municipal")
    certificate_id: Optional[str] = Field(None, description="ID do certificado específico (opcional)")
    autorizador_preference: Optional[str] = Field(None, description="Preferência de autorizador ABRASF")
    
    # Configurações da nota
    serie: str = Field("1", description="Série da nota")
    numero_nota: Optional[str] = Field(None, description="Número da nota (auto se None)")
    data_emissao: Optional[datetime] = Field(None, description="Data de emissão (now se None)")
    
    @validator('emission_type')
    def validate_emission_type(cls, v):
        valid_types = ['auto', 'mei_federal', 'abrasf', 'municipal']
        if v not in valid_types:
            raise ValueError(f'Tipo de emissão deve ser um de: {valid_types}')
        return v
    
    class Config:
        json_encoders = {
            Decimal: lambda x: float(x)
        }

class NFSeEnterpriseEmissionResponse(BaseModel):
    """Resposta da emissão NFS-e enterprise"""
    success: bool = Field(..., description="Se a emissão foi bem-sucedida")
    
    # Dados de sucesso
    nfse_numero: Optional[str] = Field(None, description="Número da NFS-e emitida")
    protocolo: Optional[str] = Field(None, description="Protocolo de controle")
    link_visualizacao: Optional[str] = Field(None, description="Link para visualizar a nota")
    data_emissao: Optional[datetime] = Field(None, description="Data/hora da emissão")
    
    # Metadata do engine enterprise
    engine_usado: str = Field(..., description="Engine usado: mei_federal, abrasf, municipal_fallback")
    municipios_covered: int = Field(0, description="Número de municípios cobertos pelo engine")
    autorizador: Optional[str] = Field(None, description="Autorizador ABRASF usado (se aplicável)")
    
    # Dados técnicos
    xml_resposta: Optional[str] = Field(None, description="XML de resposta completo")
    hash_verificacao: Optional[str] = Field(None, description="Hash para verificação")
    response_time_ms: int = Field(0, description="Tempo de resposta em ms")
    
    # Dados de erro
    error_message: Optional[str] = Field(None, description="Mensagem de erro se falhou")
    error_code: Optional[str] = Field(None, description="Código de erro específico")
    retry_after: Optional[int] = Field(None, description="Segundos para tentar novamente")
    
    class Config:
        json_encoders = {
            datetime: lambda x: x.isoformat()
        }

class SystemCoverageResponse(BaseModel):
    """Resposta da cobertura do sistema"""
    total_municipios_brasil: int = Field(..., description="Total de municípios brasileiros")
    cobertura_mei_federal: int = Field(..., description="Municípios cobertos por MEI Federal")
    cobertura_abrasf: int = Field(..., description="Municípios cobertos por ABRASF")
    cobertura_total_efetiva: int = Field(..., description="Cobertura total efetiva")
    percentual_cobertura: float = Field(..., description="Percentual de cobertura nacional")
    
    autorizadores_abrasf: List[Dict[str, Any]] = Field(..., description="Lista de autorizadores ABRASF")
    
    engine_mei_federal_ativo: bool = Field(..., description="Se engine MEI Federal está ativo")
    engine_abrasf_ativo: bool = Field(..., description="Se engine ABRASF está ativo")
    
    last_updated: datetime = Field(default_factory=datetime.now, description="Última atualização")

class EngineSelectionResponse(BaseModel):
    """Resposta do teste de seleção de engine"""
    engine_selected: str = Field(..., description="Engine selecionado")
    reason: str = Field(..., description="Razão da seleção")
    coverage: str = Field(..., description="Tipo de cobertura")
    municipios_covered: int = Field(..., description="Número de municípios cobertos")
    autorizador: Optional[str] = Field(None, description="Autorizador ABRASF (se aplicável)")
    requires_certificate: bool = Field(..., description="Se requer certificado digital")
    estimated_response_time_ms: int = Field(..., description="Tempo estimado de resposta")
    
    # Metadata adicional
    abrasf_version: Optional[str] = Field(None, description="Versão ABRASF (se aplicável)")
    mei_limits: Optional[Dict[str, float]] = Field(None, description="Limites MEI (se aplicável)")
    
    @validator('engine_selected')
    def validate_engine(cls, v):
        valid_engines = ['mei_federal', 'abrasf', 'municipal_fallback']
        if v not in valid_engines:
            raise ValueError(f'Engine deve ser um de: {valid_engines}')
        return v

class AutorizadorInfo(BaseModel):
    """Informações de um autorizador ABRASF"""
    nome: str = Field(..., description="Nome do autorizador")
    version: str = Field(..., description="Versão do autorizador")
    municipios_suportados: int = Field(..., description="Número de municípios suportados")
    abrasf_version: str = Field(..., description="Versão ABRASF suportada")
    webservice_producao: str = Field(..., description="URL webservice produção")
    webservice_homologacao: str = Field(..., description="URL webservice homologação")
    status: str = Field(..., description="Status do autorizador")
    last_tested: Optional[datetime] = Field(None, description="Último teste de conectividade")
    success_rate: float = Field(0.0, description="Taxa de sucesso nas emissões")

class MEIFederalInfo(BaseModel):
    """Informações do engine MEI Federal"""
    service_name: str = Field(..., description="Nome do serviço")
    coverage_nacional: bool = Field(True, description="Cobertura nacional")
    municipios_suportados: int = Field(5568, description="Todos os municípios brasileiros")
    requires_certificate: bool = Field(False, description="Não requer certificado")
    max_value_monthly: Decimal = Field(..., description="Valor máximo mensal MEI")
    max_value_annual: Decimal = Field(..., description="Valor máximo anual MEI")
    aliquota_iss_reduzida: Decimal = Field(..., description="Alíquota ISS reduzida MEI")
    valid_until: datetime = Field(..., description="Válido até (padrão nacional)")

class EmissionMetrics(BaseModel):
    """Métricas de emissão do sistema enterprise"""
    total_emissions: int = Field(0, description="Total de emissões")
    emissions_mei_federal: int = Field(0, description="Emissões via MEI Federal")
    emissions_abrasf: int = Field(0, description="Emissões via ABRASF")
    emissions_municipal_fallback: int = Field(0, description="Emissões via fallback municipal")
    
    success_rate_overall: float = Field(0.0, description="Taxa de sucesso geral")
    success_rate_mei: float = Field(0.0, description="Taxa de sucesso MEI Federal")
    success_rate_abrasf: float = Field(0.0, description="Taxa de sucesso ABRASF")
    
    avg_response_time_ms: int = Field(0, description="Tempo médio de resposta")
    
    period_start: datetime = Field(..., description="Início do período")
    period_end: datetime = Field(..., description="Fim do período")
