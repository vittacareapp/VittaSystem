"""
Certificate Models Enterprise

Modelos Pydantic para certificados digitais A1/A3
Validação robusta e tipos seguros para API
"""

from pydantic import BaseModel, Field, validator
from typing import Optional, List
from datetime import datetime, date

class CertificateUploadResponse(BaseModel):
    """Resposta do upload de certificado"""
    success: bool = Field(..., description="Se o upload foi bem-sucedido")
    certificate_id: Optional[str] = Field(None, description="ID do certificado criado")
    certificate_type: Optional[str] = Field(None, description="Tipo do certificado (A1 ou A3)")
    owner_cnpj: Optional[str] = Field(None, description="CNPJ do proprietário")
    owner_name: Optional[str] = Field(None, description="Nome do proprietário")
    valid_until: Optional[date] = Field(None, description="Data de expiração")
    serial_number: Optional[str] = Field(None, description="Número de série")
    error_message: Optional[str] = Field(None, description="Mensagem de erro se falhou")

class CertificateInfo(BaseModel):
    """Informações de um certificado"""
    id: str = Field(..., description="ID único do certificado")
    type: str = Field(..., description="Tipo do certificado")
    serial: str = Field(..., description="Número de série")
    owner_cnpj: str = Field(..., description="CNPJ do proprietário")
    owner_name: str = Field(..., description="Nome do proprietário")
    valid_from: date = Field(..., description="Data de início da validade")
    valid_until: date = Field(..., description="Data de expiração")
    status: str = Field(..., description="Status do certificado")
    days_until_expiry: int = Field(..., description="Dias até expiração")
    last_used_at: Optional[datetime] = Field(None, description="Último uso")
    usage_count: int = Field(0, description="Contador de uso")
    
    # HSM/Token info (para A3)
    hsm_slot_id: Optional[int] = Field(None, description="ID do slot HSM")
    token_label: Optional[str] = Field(None, description="Label do token")
    token_serial: Optional[str] = Field(None, description="Serial do token")
    
    @validator('type')
    def validate_certificate_type(cls, v):
        if v not in ['A1', 'A3']:
            raise ValueError('Tipo deve ser A1 ou A3')
        return v
    
    @validator('status')
    def validate_status(cls, v):
        valid_statuses = ['active', 'expired', 'revoked', 'suspended']
        if v not in valid_statuses:
            raise ValueError(f'Status deve ser um de: {valid_statuses}')
        return v

class CertificateListResponse(BaseModel):
    """Resposta da listagem de certificados"""
    certificates: List[CertificateInfo] = Field(..., description="Lista de certificados")
    total_count: int = Field(..., description="Total de certificados")
    active_count: int = Field(..., description="Certificados ativos")
    expired_count: int = Field(..., description="Certificados expirados")

class TokenInfo(BaseModel):
    """Informações de token A3"""
    slot_id: int = Field(..., description="ID do slot")
    label: str = Field(..., description="Label do token")
    serial: str = Field(..., description="Número de série do token")
    manufacturer: str = Field(..., description="Fabricante do token")
    available: bool = Field(..., description="Se o token está disponível")

class CertificateValidationRequest(BaseModel):
    """Requisição para validação de certificado"""
    tenant_id: str = Field(..., description="ID do tenant")
    certificate_id: str = Field(..., description="ID do certificado")
    password: str = Field(..., description="Senha do certificado")

class CertificateValidationResponse(BaseModel):
    """Resposta da validação de certificado"""
    success: bool = Field(..., description="Se a validação foi bem-sucedida")
    certificate_id: str = Field(..., description="ID do certificado validado")
    message: str = Field(..., description="Mensagem de resultado")
    certificate_info: Optional[CertificateInfo] = Field(None, description="Informações do certificado se válido")

class CertificateTestRequest(BaseModel):
    """Requisição para teste de certificado"""
    tenant_id: str = Field(..., description="ID do tenant")
    certificate_id: str = Field(..., description="ID do certificado")
    municipality_code: str = Field(..., description="Código do município para teste")
    test_type: str = Field("connectivity", description="Tipo de teste")
    
    @validator('test_type')
    def validate_test_type(cls, v):
        valid_types = ['connectivity', 'authentication', 'emission']
        if v not in valid_types:
            raise ValueError(f'Tipo de teste deve ser um de: {valid_types}')
        return v

class CertificateTestResponse(BaseModel):
    """Resposta do teste de certificado"""
    success: bool = Field(..., description="Se o teste foi bem-sucedido")
    certificate_id: str = Field(..., description="ID do certificado testado")
    municipality_code: str = Field(..., description="Código do município testado")
    municipality_name: Optional[str] = Field(None, description="Nome do município")
    test_type: str = Field(..., description="Tipo de teste executado")
    response_time_ms: Optional[int] = Field(None, description="Tempo de resposta em ms")
    message: str = Field(..., description="Mensagem de resultado")
    error_details: Optional[str] = Field(None, description="Detalhes do erro se houver")
    test_timestamp: datetime = Field(default_factory=datetime.now, description="Timestamp do teste")

class ExpiringCertificatesResponse(BaseModel):
    """Resposta de certificados próximos ao vencimento"""
    tenant_id: str = Field(..., description="ID do tenant")
    expiring_certificates: List[CertificateInfo] = Field(..., description="Certificados próximos ao vencimento")
    alert_threshold_days: int = Field(..., description="Dias de antecedência para alerta")
    total_expiring: int = Field(..., description="Total de certificados expirando")
    critical_count: int = Field(0, description="Certificados críticos (< 7 dias)")
    warning_count: int = Field(0, description="Certificados em alerta (< 30 dias)")

class CertificateUsageStats(BaseModel):
    """Estatísticas de uso de certificados"""
    certificate_id: str = Field(..., description="ID do certificado")
    tenant_id: str = Field(..., description="ID do tenant")
    total_emissions: int = Field(0, description="Total de emissões com este certificado")
    last_emission_at: Optional[datetime] = Field(None, description="Última emissão")
    success_rate: float = Field(0.0, description="Taxa de sucesso nas emissões")
    avg_response_time_ms: int = Field(0, description="Tempo médio de resposta")
    municipalities_used: List[str] = Field([], description="Municípios onde foi usado")

class CertificateSecurityAlert(BaseModel):
    """Alerta de segurança para certificados"""
    certificate_id: str = Field(..., description="ID do certificado")
    tenant_id: str = Field(..., description="ID do tenant")
    alert_type: str = Field(..., description="Tipo de alerta")
    severity: str = Field(..., description="Severidade do alerta")
    message: str = Field(..., description="Mensagem do alerta")
    recommended_action: str = Field(..., description="Ação recomendada")
    alert_timestamp: datetime = Field(default_factory=datetime.now, description="Timestamp do alerta")
    
    @validator('alert_type')
    def validate_alert_type(cls, v):
        valid_types = ['expiry_warning', 'expiry_critical', 'usage_exceeded', 'security_breach', 'invalid_cnpj']
        if v not in valid_types:
            raise ValueError(f'Tipo de alerta deve ser um de: {valid_types}')
        return v
    
    @validator('severity')
    def validate_severity(cls, v):
        valid_severities = ['low', 'medium', 'high', 'critical']
        if v not in valid_severities:
            raise ValueError(f'Severidade deve ser uma de: {valid_severities}')
        return v
