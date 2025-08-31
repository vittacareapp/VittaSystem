"""
Municipal Registry Enterprise

Registry dinâmico para configurações de municípios brasileiros
Suporte a 5.568 municípios com layouts XML específicos
Cache inteligente e descoberta automática de configurações
"""

import logging
import json
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
import asyncio
import httpx
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
import redis

logger = logging.getLogger(__name__)

class MunicipalityRegistry:
    """
    Registry enterprise para configurações municipais de NFS-e
    """
    
    def __init__(self, database_url: str, redis_url: Optional[str] = None):
        self.database_url = database_url
        self.engine = create_engine(database_url)
        self.SessionLocal = sessionmaker(bind=self.engine)
        
        # Redis para cache (opcional)
        self.redis_client = None
        if redis_url:
            try:
                self.redis_client = redis.from_url(redis_url)
                logger.info("Redis cache enabled for municipality registry")
            except Exception as e:
                logger.warning(f"Redis not available: {str(e)}")
    
    async def get_municipality_config(self, municipio_codigo: str) -> Optional[Dict[str, Any]]:
        """
        Buscar configuração de município
        
        Args:
            municipio_codigo: Código IBGE do município
            
        Returns:
            Dicionário com configuração do município ou None se não encontrado
        """
        try:
            # 1. Tentar cache Redis primeiro
            cached_config = await self._get_from_cache(municipio_codigo)
            if cached_config:
                logger.info(f"Municipality config retrieved from cache: {municipio_codigo}")
                return cached_config
            
            # 2. Buscar no banco de dados
            with self.SessionLocal() as session:
                result = session.execute(
                    text("""
                        SELECT * FROM municipal_nfse_configurations 
                        WHERE municipio_codigo = :codigo AND active = true
                    """),
                    {"codigo": municipio_codigo}
                )
                
                row = result.fetchone()
                if not row:
                    logger.warning(f"Municipality not found: {municipio_codigo}")
                    return None
                
                # Converter resultado para dict
                config = dict(row._mapping)
                
                # 3. Salvar no cache
                await self._save_to_cache(municipio_codigo, config)
                
                logger.info(f"Municipality config retrieved from database: {config['municipio_nome']}")
                return config
                
        except Exception as e:
            logger.error(f"Error getting municipality config: {str(e)}")
            return None
    
    async def list_municipalities(
        self, 
        uf: Optional[str] = None,
        support_mei: Optional[bool] = None,
        active_only: bool = True
    ) -> List[Dict[str, Any]]:
        """
        Listar municípios disponíveis
        
        Args:
            uf: Filtrar por UF (opcional)
            support_mei: Filtrar por suporte MEI (opcional)
            active_only: Apenas municípios ativos
            
        Returns:
            Lista de municípios
        """
        try:
            with self.SessionLocal() as session:
                query = "SELECT * FROM municipal_nfse_configurations WHERE 1=1"
                params = {}
                
                if active_only:
                    query += " AND active = true"
                
                if uf:
                    query += " AND uf = :uf"
                    params['uf'] = uf
                
                if support_mei is not None:
                    query += " AND support_mei = :support_mei"
                    params['support_mei'] = support_mei
                
                query += " ORDER BY municipio_nome"
                
                result = session.execute(text(query), params)
                
                municipalities = [dict(row._mapping) for row in result.fetchall()]
                
                logger.info(f"Listed {len(municipalities)} municipalities")
                return municipalities
                
        except Exception as e:
            logger.error(f"Error listing municipalities: {str(e)}")
            return []
    
    async def test_municipality_webservice(self, municipio_codigo: str) -> Dict[str, Any]:
        """
        Testar conectividade com webservice do município
        
        Args:
            municipio_codigo: Código IBGE do município
            
        Returns:
            Resultado do teste de conectividade
        """
        try:
            config = await self.get_municipality_config(municipio_codigo)
            if not config:
                return {
                    'success': False,
                    'error': 'Município não configurado',
                    'municipio': municipio_codigo
                }
            
            # Testar ambiente de homologação
            webservice_url = config['webservice_homologacao']
            
            start_time = datetime.now()
            
            async with httpx.AsyncClient(timeout=30.0) as client:
                try:
                    response = await client.get(webservice_url)
                    response_time = (datetime.now() - start_time).total_seconds() * 1000
                    
                    test_result = {
                        'success': True,
                        'municipio': config['municipio_nome'],
                        'webservice_url': webservice_url,
                        'status_code': response.status_code,
                        'response_time_ms': int(response_time),
                        'layout_version': config['layout_version']
                    }
                    
                    # Atualizar estatísticas no banco
                    await self._update_test_statistics(municipio_codigo, True, int(response_time))
                    
                    logger.info(f"Webservice test successful: {config['municipio_nome']}")
                    return test_result
                    
                except httpx.TimeoutException:
                    await self._update_test_statistics(municipio_codigo, False, 30000)
                    return {
                        'success': False,
                        'error': 'Timeout na conexão',
                        'municipio': config['municipio_nome'],
                        'webservice_url': webservice_url
                    }
                    
        except Exception as e:
            logger.error(f"Error testing municipality webservice: {str(e)}")
            return {
                'success': False,
                'error': str(e),
                'municipio': municipio_codigo
            }
    
    async def add_municipality_config(self, config: Dict[str, Any]) -> bool:
        """
        Adicionar nova configuração de município
        
        Args:
            config: Configuração do município
            
        Returns:
            True se adicionado com sucesso
        """
        try:
            with self.SessionLocal() as session:
                session.execute(
                    text("""
                        INSERT INTO municipal_nfse_configurations (
                            municipio_codigo, municipio_nome, uf,
                            webservice_producao, webservice_homologacao,
                            layout_version, xml_namespace, root_element,
                            support_mei, active
                        ) VALUES (
                            :codigo, :nome, :uf,
                            :webservice_prod, :webservice_hom,
                            :layout, :namespace, :root_element,
                            :support_mei, :active
                        ) ON CONFLICT (municipio_codigo) DO UPDATE SET
                            webservice_producao = EXCLUDED.webservice_producao,
                            webservice_homologacao = EXCLUDED.webservice_homologacao,
                            layout_version = EXCLUDED.layout_version,
                            updated_at = now()
                    """),
                    config
                )
                
                session.commit()
                
                # Invalidar cache
                await self._invalidate_cache(config['codigo'])
                
                logger.info(f"Municipality config added/updated: {config['nome']}")
                return True
                
        except Exception as e:
            logger.error(f"Error adding municipality config: {str(e)}")
            return False
    
    async def _get_from_cache(self, municipio_codigo: str) -> Optional[Dict[str, Any]]:
        """
        Buscar configuração no cache Redis
        """
        if not self.redis_client:
            return None
            
        try:
            cache_key = f"municipality:{municipio_codigo}"
            cached_data = self.redis_client.get(cache_key)
            
            if cached_data:
                return json.loads(cached_data)
                
        except Exception as e:
            logger.warning(f"Error getting from cache: {str(e)}")
            
        return None
    
    async def _save_to_cache(self, municipio_codigo: str, config: Dict[str, Any]):
        """
        Salvar configuração no cache Redis
        """
        if not self.redis_client:
            return
            
        try:
            cache_key = f"municipality:{municipio_codigo}"
            ttl = config.get('cache_ttl_seconds', 3600)
            
            # Converter datetime para string para serialização JSON
            config_for_cache = config.copy()
            for key, value in config_for_cache.items():
                if isinstance(value, datetime):
                    config_for_cache[key] = value.isoformat()
            
            self.redis_client.setex(
                cache_key,
                ttl,
                json.dumps(config_for_cache, default=str)
            )
            
        except Exception as e:
            logger.warning(f"Error saving to cache: {str(e)}")
    
    async def _invalidate_cache(self, municipio_codigo: str):
        """
        Invalidar cache de município
        """
        if not self.redis_client:
            return
            
        try:
            cache_key = f"municipality:{municipio_codigo}"
            self.redis_client.delete(cache_key)
            
        except Exception as e:
            logger.warning(f"Error invalidating cache: {str(e)}")
    
    async def _update_test_statistics(self, municipio_codigo: str, success: bool, response_time_ms: int):
        """
        Atualizar estatísticas de teste no banco
        """
        try:
            with self.SessionLocal() as session:
                session.execute(
                    text("""
                        UPDATE municipal_nfse_configurations SET
                            last_tested_at = NOW(),
                            avg_response_time_ms = CASE 
                                WHEN avg_response_time_ms = 0 THEN :response_time
                                ELSE (avg_response_time_ms + :response_time) / 2
                            END,
                            test_success_rate = CASE
                                WHEN test_success_rate = 0 THEN CASE WHEN :success THEN 100.0 ELSE 0.0 END
                                ELSE (test_success_rate * 0.9) + (CASE WHEN :success THEN 10.0 ELSE 0.0 END)
                            END
                        WHERE municipio_codigo = :codigo
                    """),
                    {
                        'codigo': municipio_codigo,
                        'response_time': response_time_ms,
                        'success': success
                    }
                )
                
                session.commit()
                
        except Exception as e:
            logger.error(f"Error updating test statistics: {str(e)}")

# Factory function
def create_municipality_registry(database_url: str, redis_url: Optional[str] = None) -> MunicipalityRegistry:
    """
    Criar instância do Municipal Registry
    """
    return MunicipalityRegistry(database_url, redis_url)
