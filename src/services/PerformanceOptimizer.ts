import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

interface PerformanceMetric {
  metric_type: 'query_performance' | 'component_render' | 'api_response' | 'user_interaction';
  metric_name: string;
  measured_value: number;
  metric_unit: 'ms' | 'mb' | 'count' | 'percentage';
  context_data?: any;
}

interface CacheEntry {
  cache_key: string;
  cache_category: 'dashboard' | 'reports' | 'charts' | 'lists';
  cached_data: any;
  expires_at: string;
  dependencies?: string[];
}

interface CacheOptions {
  ttl?: number; // Time to live em segundos
  dependencies?: string[]; // Tabelas que invalidam o cache
  category?: string;
}

/**
 * Sprint 6: Performance Optimizer - Cache Inteligente + Métricas
 * Cache multi-layer + query optimization + component memoization
 * Integra com intelligent_cache + performance_metrics novas tabelas
 * Preserva TODAS estruturas existentes (190 services + 147 chart)
 */
export class PerformanceOptimizer {
  private tenantId: string;
  private memoryCache: Map<string, { data: any; expires: number }> = new Map();
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Cache inteligente com múltiplas camadas
   * Layer 1: Memory cache (tempo real)
   * Layer 2: Database cache (persistente)
   */
  async getCached<T>(
    key: string, 
    dataFetcher: () => Promise<T>, 
    options: CacheOptions = {}
  ): Promise<T> {
    const fullKey = `${this.tenantId}:${key}`;
    const ttl = options.ttl || 300; // 5 minutos padrão
    const now = Date.now();
    
    try {
      // Layer 1: Memory cache
      const memoryEntry = this.memoryCache.get(fullKey);
      if (memoryEntry && memoryEntry.expires > now) {
        await this.recordMetric({
          metric_type: 'query_performance',
          metric_name: 'cache_hit_memory',
          measured_value: 1,
          metric_unit: 'count',
          context_data: { cache_key: key }
        });
        return memoryEntry.data;
      }
      
      // Layer 2: Database cache
      const { data: dbCache } = await supabase
        .from('intelligent_cache')
        .select('cached_data, expires_at')
        .eq('tenant_id', this.tenantId)
        .eq('cache_key', key)
        .gt('expires_at', new Date().toISOString())
        .single();
        
      if (dbCache) {
        // Atualizar memory cache
        this.memoryCache.set(fullKey, {
          data: dbCache.cached_data,
          expires: now + (ttl * 1000)
        });
        
        // Atualizar estatísticas de hit
        await supabase
          .from('intelligent_cache')
          .update({
            hit_count: supabase.rpc('increment_cache_hit', { cache_key: key }),
            last_accessed_at: new Date().toISOString()
          })
          .eq('tenant_id', this.tenantId)
          .eq('cache_key', key);
          
        await this.recordMetric({
          metric_type: 'query_performance',
          metric_name: 'cache_hit_database',
          measured_value: 1,
          metric_unit: 'count',
          context_data: { cache_key: key }
        });
        
        return dbCache.cached_data;
      }
      
      // Cache miss - buscar dados
      const startTime = performance.now();
      const data = await dataFetcher();
      const endTime = performance.now();
      
      // Salvar nos dois layers
      const expiresAt = new Date(now + (ttl * 1000));
      
      // Memory cache
      this.memoryCache.set(fullKey, {
        data,
        expires: expiresAt.getTime()
      });
      
      // Database cache
      await supabase
        .from('intelligent_cache')
        .upsert({
          tenant_id: this.tenantId,
          cache_key: key,
          cache_category: options.category || 'general',
          cached_data: data,
          data_size: JSON.stringify(data).length,
          expires_at: expiresAt.toISOString(),
          dependencies: options.dependencies || [],
          hit_count: 0,
          last_accessed_at: new Date().toISOString()
        });
        
      // Registrar métrica de cache miss + tempo de execução
      await this.recordMetric({
        metric_type: 'query_performance',
        metric_name: 'cache_miss',
        measured_value: endTime - startTime,
        metric_unit: 'ms',
        context_data: { 
          cache_key: key, 
          data_size: JSON.stringify(data).length 
        }
      });
      
      return data;
      
    } catch (error) {
      logger.error('Error in cache operation', error as Error, { key, tenantId: this.tenantId });
      
      // Fallback: executar dataFetcher sem cache em caso de erro
      return await dataFetcher();
    }
  }
  
  /**
   * Invalida cache por chave ou dependências
   */
  async invalidateCache(key?: string, dependencies?: string[]): Promise<void> {
    try {
      if (key) {
        // Invalidar cache específico
        const fullKey = `${this.tenantId}:${key}`;
        this.memoryCache.delete(fullKey);
        
        await supabase
          .from('intelligent_cache')
          .update({ expires_at: new Date(Date.now() - 1000).toISOString() })
          .eq('tenant_id', this.tenantId)
          .eq('cache_key', key);
      }
      
      if (dependencies && dependencies.length > 0) {
        // Invalidar por dependências (ex: invalidar cache de dashboard quando patients são alterados)
        for (const dependency of dependencies) {
          await supabase.rpc('invalidate_cache_by_table', { table_name: dependency });
        }
      }
      
    } catch (error) {
      logger.error('Error invalidating cache', error as Error);
    }
  }
  
  /**
   * Otimiza query Supabase com cache automático
   */
  async optimizedQuery<T>(
    tableName: string,
    queryBuilder: any,
    cacheKey: string,
    options: CacheOptions = {}
  ): Promise<T[]> {
    return await this.getCached(
      `query:${tableName}:${cacheKey}`,
      async () => {
        const startTime = performance.now();
        const { data, error } = await queryBuilder;
        const endTime = performance.now();
        
        if (error) throw error;
        
        // Registrar performance da query
        await this.recordMetric({
          metric_type: 'query_performance',
          metric_name: `${tableName}_query`,
          measured_value: endTime - startTime,
          metric_unit: 'ms',
          context_data: { 
            table: tableName,
            records_count: data?.length || 0 
          }
        });
        
        return data || [];
      },
      {
        ttl: options.ttl || 300,
        dependencies: [tableName, ...(options.dependencies || [])],
        category: 'lists'
      }
    );
  }
  
  /**
   * Cache especializado para dashboards
   * Usa accounting_entries + chart_of_accounts + services existentes
   */
  async getCachedDashboardData(dashboardType: 'financial' | 'clinical' | 'management') {
    return await this.getCached(
      `dashboard:${dashboardType}`,
      async () => {
        switch (dashboardType) {
          case 'financial':
            return await this.generateFinancialDashboard();
          case 'clinical':
            return await this.generateClinicalDashboard();
          case 'management':
            return await this.generateManagementDashboard();
          default:
            return {};
        }
      },
      {
        ttl: 600, // 10 minutos para dashboards
        dependencies: this.getDashboardDependencies(dashboardType),
        category: 'dashboard'
      }
    );
  }
  
  /**
   * Dashboard financeiro otimizado (usa estruturas existentes)
   */
  private async generateFinancialDashboard() {
    const currentMonth = new Date().toISOString().substring(0, 7) + '-01';
    
    // Usar account_balances otimizado (Sprint 4)
    const { data: balances } = await supabase
      .from('account_balances')
      .select(`
        debit_total,
        credit_total,
        chart_of_accounts (type, name)
      `)
      .eq('tenant_id', this.tenantId)
      .eq('balance_date', currentMonth);
      
    // Usar accounts_receivable existente
    const { data: receivables } = await supabase
      .from('accounts_receivable')
      .select('amount, status, due_date')
      .eq('tenant_id', this.tenantId);
      
    // Usar accounts_payable existente
    const { data: payables } = await supabase
      .from('accounts_payable')
      .select('amount, status, due_date')
      .eq('tenant_id', this.tenantId);
      
    const receitas = balances?.filter(b => b.chart_of_accounts?.type === 'RECEITA') || [];
    const despesas = balances?.filter(b => b.chart_of_accounts?.type === 'DESPESA') || [];
    
    return {
      revenue: receitas.reduce((sum, r) => sum + ((r.credit_total || 0) - (r.debit_total || 0)), 0),
      expenses: despesas.reduce((sum, d) => sum + ((d.debit_total || 0) - (d.credit_total || 0)), 0),
      receivables_pending: receivables?.filter(r => r.status === 'pending').length || 0,
      payables_pending: payables?.filter(p => p.status === 'pending').length || 0,
      receivables_overdue: receivables?.filter(r => 
        r.status === 'pending' && new Date(r.due_date) < new Date()
      ).length || 0,
      updated_at: new Date().toISOString()
    };
  }
  
  /**
   * Dashboard clínico otimizado (usa estruturas existentes)
   */
  private async generateClinicalDashboard() {
    const today = new Date().toISOString().split('T')[0];
    
    // Usar appointments existente
    const { data: todayAppointments } = await supabase
      .from('appointments')
      .select('status')
      .eq('tenant_id', this.tenantId)
      .gte('start_time', today)
      .lt('start_time', new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString());
      
    // Usar patients existente
    const { data: patients } = await supabase
      .from('patients')
      .select('id, created_at')
      .eq('tenant_id', this.tenantId);
      
    return {
      today_appointments: todayAppointments?.length || 0,
      completed_today: todayAppointments?.filter(a => a.status === 'completed').length || 0,
      total_patients: patients?.length || 0,
      new_patients_month: patients?.filter(p => 
        new Date(p.created_at).getMonth() === new Date().getMonth()
      ).length || 0,
      updated_at: new Date().toISOString()
    };
  }
  
  /**
   * Dashboard de gestão otimizado
   */
  private async generateManagementDashboard() {
    // Usar services existente (190 services preservados)
    const { data: services } = await supabase
      .from('services')
      .select('category, value')
      .eq('tenant_id', this.tenantId)
      .eq('active', true);
      
    return {
      total_services: services?.length || 0,
      services_by_category: this.groupServicesByCategory(services || []),
      average_service_value: services?.length 
        ? services.reduce((sum, s) => sum + (s.value || 0), 0) / services.length
        : 0,
      updated_at: new Date().toISOString()
    };
  }
  
  /**
   * Define dependências por tipo de dashboard
   */
  private getDashboardDependencies(dashboardType: string): string[] {
    switch (dashboardType) {
      case 'financial':
        return ['account_balances', 'accounts_receivable', 'accounts_payable', 'accounting_entries'];
      case 'clinical':
        return ['appointments', 'patients', 'treatments'];
      case 'management':
        return ['services', 'quotes', 'contracts'];
      default:
        return [];
    }
  }
  
  /**
   * Agrupa serviços por categoria
   */
  private groupServicesByCategory(services: any[]) {
    const grouped: Record<string, number> = {};
    
    for (const service of services) {
      const category = service.category || 'Outros';
      grouped[category] = (grouped[category] || 0) + 1;
    }
    
    return grouped;
  }
  
  /**
   * Registra métrica de performance
   */
  async recordMetric(metric: PerformanceMetric): Promise<void> {
    try {
      await supabase
        .from('performance_metrics')
        .insert({
          tenant_id: this.tenantId,
          ...metric,
          measured_at: new Date().toISOString()
        });
    } catch (error) {
      // Falha silenciosa para não impactar UX
      logger.error('Error recording performance metric', error as Error);
    }
  }
  
  /**
   * Otimizador de componentes React
   * HOC para memoização automática
   */
  static withPerformanceOptimization<P extends object>(
    Component: React.ComponentType<P>,
    memoKeys?: (keyof P)[]
  ) {
    return React.memo(Component, (prevProps, nextProps) => {
      if (!memoKeys) return false;
      
      // Comparação superficial apenas das chaves especificadas
      for (const key of memoKeys) {
        if (prevProps[key] !== nextProps[key]) {
          return false;
        }
      }
      
      return true;
    });
  }
  
  /**
   * Hook para cache de queries React
   */
  static useOptimizedQuery<T>(
    queryKey: string,
    queryFn: () => Promise<T>,
    deps: any[] = [],
    ttl: number = 300
  ) {
    const [data, setData] = React.useState<T | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [error, setError] = React.useState<Error | null>(null);
    
    React.useEffect(() => {
      const fetchData = async () => {
        try {
          setIsLoading(true);
          setError(null);
          
          const result = await queryFn();
          setData(result);
        } catch (err) {
          setError(err as Error);
        } finally {
          setIsLoading(false);
        }
      };
      
      fetchData();
    }, deps);
    
    return { data, isLoading, error };
  }
  
  /**
   * Limpeza automática de cache expirado
   */
  async cleanupExpiredCache(): Promise<number> {
    try {
      // Limpar memory cache
      const now = Date.now();
      let memoryCleanedCount = 0;
      
      for (const [key, entry] of this.memoryCache.entries()) {
        if (entry.expires < now) {
          this.memoryCache.delete(key);
          memoryCleanedCount++;
        }
      }
      
      // Limpar database cache via função SQL
      await supabase.rpc('cleanup_expired_cache');
      
      await this.recordMetric({
        metric_type: 'cache_cleanup',
        metric_name: 'memory_entries_cleaned',
        measured_value: memoryCleanedCount,
        metric_unit: 'count'
      });
      
      return memoryCleanedCount;
      
    } catch (error) {
      logger.error('Error cleaning up cache', error as Error);
      return 0;
    }
  }
  
  /**
   * Análise de performance do sistema
   */
  async getPerformanceAnalysis(dateStart?: string, dateEnd?: string) {
    try {
      let query = supabase
        .from('performance_metrics')
        .select('metric_type, metric_name, measured_value, metric_unit, measured_at')
        .eq('tenant_id', this.tenantId);
        
      if (dateStart) {
        query = query.gte('measured_at', dateStart);
      }
      
      if (dateEnd) {
        query = query.lte('measured_at', dateEnd);
      }
      
      const { data: metrics } = await query;
      
      if (!metrics) return null;
      
      // Análise por tipo de métrica
      const byType = {
        query_performance: this.analyzeQueryMetrics(metrics.filter(m => m.metric_type === 'query_performance')),
        component_render: this.analyzeRenderMetrics(metrics.filter(m => m.metric_type === 'component_render')),
        api_response: this.analyzeAPIMetrics(metrics.filter(m => m.metric_type === 'api_response'))
      };
      
      return {
        total_metrics: metrics.length,
        analysis_period: `${dateStart || 'início'} até ${dateEnd || 'agora'}`,
        performance_by_type: byType,
        recommendations: this.generatePerformanceRecommendations(byType)
      };
      
    } catch (error) {
      logger.error('Error analyzing performance', error as Error);
      return null;
    }
  }
  
  /**
   * Analisa métricas de queries
   */
  private analyzeQueryMetrics(metrics: any[]) {
    if (metrics.length === 0) return { avg_time: 0, cache_hit_rate: 0 };
    
    const queryTimes = metrics.filter(m => m.metric_name.includes('query')).map(m => m.measured_value);
    const cacheHits = metrics.filter(m => m.metric_name.includes('cache_hit')).length;
    const cacheMisses = metrics.filter(m => m.metric_name.includes('cache_miss')).length;
    
    return {
      avg_query_time: queryTimes.length > 0 ? queryTimes.reduce((a, b) => a + b, 0) / queryTimes.length : 0,
      cache_hit_rate: (cacheHits + cacheMisses) > 0 ? (cacheHits / (cacheHits + cacheMisses)) * 100 : 0,
      total_queries: queryTimes.length
    };
  }
  
  /**
   * Analisa métricas de renderização
   */
  private analyzeRenderMetrics(metrics: any[]) {
    if (metrics.length === 0) return { avg_render_time: 0 };
    
    const renderTimes = metrics.map(m => m.measured_value);
    
    return {
      avg_render_time: renderTimes.reduce((a, b) => a + b, 0) / renderTimes.length,
      total_renders: renderTimes.length
    };
  }
  
  /**
   * Analisa métricas de API
   */
  private analyzeAPIMetrics(metrics: any[]) {
    if (metrics.length === 0) return { avg_response_time: 0 };
    
    const responseTimes = metrics.map(m => m.measured_value);
    
    return {
      avg_response_time: responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length,
      total_requests: responseTimes.length
    };
  }
  
  /**
   * Gera recomendações de performance
   */
  private generatePerformanceRecommendations(analysis: any): string[] {
    const recommendations: string[] = [];
    
    if (analysis.query_performance.avg_query_time > 500) {
      recommendations.push('Considere otimizar queries lentas (>500ms)');
    }
    
    if (analysis.query_performance.cache_hit_rate < 70) {
      recommendations.push('Cache hit rate baixo - aumentar TTL ou revisar invalidação');
    }
    
    if (analysis.component_render.avg_render_time > 100) {
      recommendations.push('Componentes renderizando lentamente - usar React.memo');
    }
    
    if (analysis.api_response.avg_response_time > 1000) {
      recommendations.push('APIs lentas - verificar endpoints Supabase');
    }
    
    return recommendations;
  }
  
  /**
   * Pré-carrega dados críticos
   * Usa services + chart_of_accounts + patients existentes
   */
  async preloadCriticalData(): Promise<void> {
    try {
      // Pré-carregar dados mais acessados
      await Promise.all([
        this.getCached('services_active', async () => {
          const { data } = await supabase
            .from('services')
            .select('*')
            .eq('tenant_id', this.tenantId)
            .eq('active', true);
          return data || [];
        }, { ttl: 1800, dependencies: ['services'] }), // 30 min
        
        this.getCached('chart_accounts_summary', async () => {
          const { data } = await supabase
            .from('chart_of_accounts')
            .select('code, name, type')
            .eq('tenant_id', this.tenantId)
            .eq('active', true);
          return data || [];
        }, { ttl: 3600, dependencies: ['chart_of_accounts'] }), // 1 hora
        
        this.getCached('patients_recent', async () => {
          const { data } = await supabase
            .from('patients')
            .select('id, first_name, last_name, phone')
            .eq('tenant_id', this.tenantId)
            .order('created_at', { ascending: false })
            .limit(50);
          return data || [];
        }, { ttl: 600, dependencies: ['patients'] }) // 10 min
      ]);
      
      logger.info('Critical data preloaded successfully', {
        tenantId: this.tenantId
      });
      
    } catch (error) {
      logger.error('Error preloading critical data', error as Error);
    }
  }
}

export default PerformanceOptimizer;
