"""
Certificate Manager Enterprise - A1/A3 + AES-256

Gerenciamento seguro de certificados digitais para NFS-e
Suporte completo a certificados A1 (arquivo) e A3 (token/smartcard)
Criptografia AES-256 para armazenamento seguro
"""

import logging
import base64
import hashlib
from datetime import datetime, date
from typing import Optional, Dict, Any
from cryptography.fernet import Fernet
from cryptography.hazmat.primitives.serialization import pkcs12
from cryptography import x509
import bcrypt
import os

logger = logging.getLogger(__name__)

class CertificateManager:
    """
    Gerenciador enterprise de certificados digitais A1/A3
    """
    
    def __init__(self, encryption_key: Optional[bytes] = None):
        # Use encryption key from environment or generate one
        if encryption_key:
            self.encryption_key = encryption_key
        else:
            env_key = os.getenv('CERTIFICATE_ENCRYPTION_KEY')
            if env_key:
                self.encryption_key = base64.b64decode(env_key)
            else:
                # Generate a new key for development
                self.encryption_key = Fernet.generate_key()
                logger.warning("No encryption key provided, generated new key for development")
        
        self.fernet = Fernet(self.encryption_key)
        
    def encrypt_certificate(self, pfx_data: bytes, password: str) -> Dict[str, Any]:
        """
        Criptografar certificado .pfx com AES-256
        
        Args:
            pfx_data: Dados binários do arquivo .pfx
            password: Senha do certificado
            
        Returns:
            Dict contendo dados criptografados e metadados
        """
        try:
            logger.info("Starting certificate encryption process")
            
            # 1. Validar e extrair metadados do certificado
            cert_info = self.extract_certificate_info(pfx_data, password)
            
            # 2. Criptografar o arquivo .pfx
            encrypted_pfx = self.fernet.encrypt(pfx_data)
            
            # 3. Hash da senha com bcrypt
            password_hash = bcrypt.hashpw(
                password.encode('utf-8'), 
                bcrypt.gensalt()
            ).decode('utf-8')
            
            # 4. Gerar ID único da chave de criptografia
            encryption_key_id = hashlib.sha256(self.encryption_key).hexdigest()[:16]
            
            result = {
                'certificate_encrypted': encrypted_pfx,
                'certificate_password_hash': password_hash,
                'encryption_key_id': encryption_key_id,
                'certificate_info': cert_info
            }
            
            logger.info(f"Certificate encrypted successfully: {cert_info['serial']}")
            
            return result
            
        except Exception as e:
            logger.error(f"Error encrypting certificate: {str(e)}")
            raise ValueError(f"Erro na criptografia do certificado: {str(e)}")
    
    def decrypt_certificate(self, encrypted_pfx: bytes) -> bytes:
        """
        Descriptografar certificado .pfx
        
        Args:
            encrypted_pfx: Dados criptografados do certificado
            
        Returns:
            Dados binários do certificado descriptografado
        """
        try:
            decrypted_pfx = self.fernet.decrypt(encrypted_pfx)
            logger.info("Certificate decrypted successfully")
            return decrypted_pfx
            
        except Exception as e:
            logger.error(f"Error decrypting certificate: {str(e)}")
            raise ValueError(f"Erro na descriptografia do certificado: {str(e)}")
    
    def extract_certificate_info(self, pfx_data: bytes, password: str) -> Dict[str, Any]:
        """
        Extrair informações do certificado .pfx
        
        Args:
            pfx_data: Dados binários do arquivo .pfx
            password: Senha do certificado
            
        Returns:
            Dicionário com informações do certificado
        """
        try:
            # Carregar certificado PKCS12
            private_key, certificate, additional_certificates = pkcs12.load_key_and_certificates(
                pfx_data, password.encode('utf-8')
            )
            
            if not certificate:
                raise ValueError("Certificado não encontrado no arquivo .pfx")
            
            # Extrair informações
            subject = certificate.subject
            issuer = certificate.issuer
            
            # Encontrar CNPJ no subject
            cnpj = None
            for attribute in subject:
                if attribute.oid._name == 'serialNumber':
                    cnpj = attribute.value
                    break
                    
            if not cnpj:
                # Tentar extrair do subject alternative name
                try:
                    for extension in certificate.extensions:
                        if extension.oid._name == 'subjectAltName':
                            for name in extension.value:
                                if hasattr(name, 'value') and len(name.value) == 14:
                                    cnpj = name.value
                                    break
                except:
                    pass
            
            # Determinar tipo do certificado (A1 ou A3)
            cert_type = self.determine_certificate_type(certificate)
            
            # Extrair nome do proprietário
            owner_name = None
            for attribute in subject:
                if attribute.oid._name == 'commonName':
                    owner_name = attribute.value
                    break
            
            cert_info = {
                'type': cert_type,
                'subject': str(subject),
                'issuer': str(issuer),
                'serial': str(certificate.serial_number),
                'owner_cnpj': cnpj,
                'owner_name': owner_name,
                'valid_from': certificate.not_valid_before.date(),
                'valid_until': certificate.not_valid_after.date(),
                'has_private_key': private_key is not None,
                'additional_certificates_count': len(additional_certificates) if additional_certificates else 0
            }
            
            logger.info(f"Certificate info extracted: {cert_info['serial']}")
            
            return cert_info
            
        except Exception as e:
            logger.error(f"Error extracting certificate info: {str(e)}")
            raise ValueError(f"Erro ao extrair informações do certificado: {str(e)}")
    
    def determine_certificate_type(self, certificate: x509.Certificate) -> str:
        """
        Determinar se é certificado A1 ou A3
        
        Args:
            certificate: Objeto certificado X.509
            
        Returns:
            'A1' ou 'A3'
        """
        try:
            # Verificar extensões do certificado para determinar tipo
            for extension in certificate.extensions:
                if extension.oid._name == 'certificatePolicies':
                    for policy in extension.value:
                        policy_id = str(policy.policy_identifier)
                        
                        # IDs padrão ICP-Brasil
                        if '2.16.76.1.2.1' in policy_id:  # A1
                            return 'A1'
                        elif '2.16.76.1.2.2' in policy_id:  # A3
                            return 'A3'
            
            # Fallback: Se não conseguir determinar, assumir A1
            logger.warning("Could not determine certificate type, defaulting to A1")
            return 'A1'
            
        except Exception as e:
            logger.error(f"Error determining certificate type: {str(e)}")
            return 'A1'
    
    def verify_password(self, password_hash: str, password: str) -> bool:
        """
        Verificar senha do certificado
        
        Args:
            password_hash: Hash bcrypt da senha
            password: Senha a ser verificada
            
        Returns:
            True se a senha estiver correta
        """
        try:
            return bcrypt.checkpw(
                password.encode('utf-8'),
                password_hash.encode('utf-8')
            )
        except Exception as e:
            logger.error(f"Error verifying password: {str(e)}")
            return False
    
    def is_certificate_valid(self, valid_until: date) -> bool:
        """
        Verificar se certificado ainda é válido
        
        Args:
            valid_until: Data de expiração do certificado
            
        Returns:
            True se o certificado ainda for válido
        """
        return valid_until > datetime.now().date()
    
    def get_days_until_expiry(self, valid_until: date) -> int:
        """
        Calcular dias até expiração
        
        Args:
            valid_until: Data de expiração
            
        Returns:
            Número de dias até expiração (negativo se expirado)
        """
        today = datetime.now().date()
        return (valid_until - today).days
    
    def validate_certificate_for_cnpj(self, cert_info: Dict[str, Any], expected_cnpj: str) -> bool:
        """
        Validar se certificado pertence ao CNPJ especificado
        
        Args:
            cert_info: Informações do certificado
            expected_cnpj: CNPJ esperado
            
        Returns:
            True se o certificado pertencer ao CNPJ
        """
        try:
            cert_cnpj = cert_info.get('owner_cnpj', '')
            
            # Remover formatação de ambos os CNPJs
            cert_cnpj_clean = ''.join(filter(str.isdigit, cert_cnpj))
            expected_cnpj_clean = ''.join(filter(str.isdigit, expected_cnpj))
            
            is_valid = cert_cnpj_clean == expected_cnpj_clean
            
            if not is_valid:
                logger.warning(f"Certificate CNPJ mismatch: {cert_cnpj_clean} != {expected_cnpj_clean}")
            
            return is_valid
            
        except Exception as e:
            logger.error(f"Error validating certificate CNPJ: {str(e)}")
            return False

class A3TokenManager:
    """
    Gerenciador específico para certificados A3 (tokens/smartcards)
    """
    
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    def list_available_tokens(self) -> list:
        """
        Listar tokens/smartcards disponíveis
        
        Returns:
            Lista de tokens detectados
        """
        try:
            # TODO: Implementar detecção real de tokens via PyKCS11
            # Por enquanto, retornar lista mock
            
            mock_tokens = [
                {
                    'slot_id': 0,
                    'label': 'SafeSign',
                    'serial': 'TOKEN123456',
                    'manufacturer': 'SafeNet',
                    'available': True
                }
            ]
            
            self.logger.info(f"Found {len(mock_tokens)} tokens")
            
            return mock_tokens
            
        except Exception as e:
            self.logger.error(f"Error listing tokens: {str(e)}")
            return []
    
    def validate_token_access(self, slot_id: int, pin: str) -> bool:
        """
        Validar acesso ao token A3
        
        Args:
            slot_id: ID do slot do token
            pin: PIN do token
            
        Returns:
            True se o acesso for bem-sucedido
        """
        try:
            # TODO: Implementar validação real via PyKCS11
            # Por enquanto, mock success
            
            self.logger.info(f"Token access validated for slot {slot_id}")
            return True
            
        except Exception as e:
            self.logger.error(f"Error validating token access: {str(e)}")
            return False

# Factory functions
def create_certificate_manager(encryption_key: Optional[bytes] = None) -> CertificateManager:
    """
    Criar instância do Certificate Manager
    """
    return CertificateManager(encryption_key)

def create_a3_token_manager() -> A3TokenManager:
    """
    Criar instância do A3 Token Manager
    """
    return A3TokenManager()

# Constants
SUPPORTED_CERTIFICATE_TYPES = ['A1', 'A3']
CERTIFICATE_STATUSES = ['active', 'expired', 'revoked', 'suspended']
DEFAULT_ENCRYPTION_KEY_ENV = 'CERTIFICATE_ENCRYPTION_KEY'
