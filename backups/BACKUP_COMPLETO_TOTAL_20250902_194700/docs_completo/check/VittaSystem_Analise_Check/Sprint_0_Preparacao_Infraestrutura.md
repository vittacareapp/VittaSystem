# Sprint 0: Preparação e Infraestrutura Base

**📅 Duração**: 1 semana  
**🎯 Objetivo**: Preparar infraestrutura, ambiente e base para o MVP COMPLETO  
**👥 Team**: HelixDev + DevOps

## 📋 **BACKUP**

**Segurança**: Antes de iniciar o trabalho devemos fazer um backup completo da solução por segurança e retorno fácil em caso de problemas futuros o caminho a ser salvo: /Users/edersonraminelli/Applications/VittaSystem/backups 

---

## 📋 **CONTEXTO E NECESSIDADE**

**Situação**: Antes de iniciar as sprints funcionais, precisamos de uma **infraestrutura robusta** que suporte:
- Microserviços (NFS-e Python)
- Webhooks externos (ASAAS, Clicksign)  
- Monitoramento e logs estruturados
- Ambientes de desenvolvimento e produção separados

**Criticidade**: **BLOQUEADOR** - Sem infraestrutura adequada, as sprints funcionais terão problemas de qualidade e debugging.

---

## 🎯 **OBJETIVOS FUNCIONAIS**

### 1. **Setup de Branch Strategy Rigoroso**
- Branch `main` protegida com aprovação obrigatória
- Branch `develop` para integração contínua
- Branches `feature/mvp-*` para cada sprint
- Conventional commits obrigatórios

### 2. **Infraestrutura de Monitoramento**
- Logs estruturados com níveis (error, warn, info, debug)
- Sentry para error tracking em produção
- Health checks para todos os serviços

### 3. **Environment Management**
- Configuração clara de ambientes (dev, staging, prod)
- Secrets management via Supabase Vault
- Environment variables documentadas

### 4. **Docker & CI/CD Base**
- Dockerfiles para microserviços
- GitHub Actions para CI/CD
- Deploy automatizado no Netlify

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS DETALHADAS**

### **BRANCH STRATEGY**

#### **Configuração Git Flow**
```bash
# Estrutura de branches
main                    # Produção estável
├── develop            # Integração principal  
├── feature/mvp-sprint-1    # Sprint 1: ASAAS + Funil
├── feature/mvp-sprint-2    # Sprint 2: NFS-e + Assinatura
├── feature/mvp-sprint-3    # Sprint 3: Conciliação + NFe
├── feature/mvp-sprint-4    # Sprint 4: Motor Contábil
├── feature/mvp-sprint-5    # Sprint 5: SPED + Conformidade
└── hotfix/*               # Correções urgentes

# Branch protection rules (GitHub)
main:
  - Require pull request reviews (1 reviewer minimum)
  - Require status checks to pass
  - Require branches to be up to date
  - Include administrators

develop:
  - Require pull request reviews
  - Require status checks to pass
```

#### **Conventional Commits Setup**
```json
// .commitlintrc.json
{
  "extends": ["@commitlint/config-conventional"],
  "rules": {
    "type-enum": [
      2, "always", [
        "feat", "fix", "docs", "style", "refactor", 
        "perf", "test", "build", "ci", "chore"
      ]
    ],
    "scope-enum": [
      2, "always", [
        "asaas", "nfse", "kanban", "contracts", 
        "banking", "accounting", "sped", "auth"
      ]
    ]
  }
}

// Exemplos de commits válidos:
// feat(asaas): add PIX payment generation
// fix(webhook): handle ASAAS payment confirmation
// docs(sprint): update technical specifications
```

### **LOGGING E MONITORAMENTO**

#### **Structured Logging Service**
```typescript
// src/lib/logger.ts
import { createLogger, format, transports } from 'winston';

interface LogContext {
  userId?: string;
  tenantId?: string;
  requestId?: string;
  component?: string;
}

class Logger {
  private logger;
  
  constructor() {
    this.logger = createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: format.combine(
        format.timestamp(),
        format.errors({ stack: true }),
        format.json()
      ),
      transports: [
        new transports.Console({
          format: process.env.NODE_ENV === 'development' 
            ? format.simple() 
            : format.json()
        }),
        // Produção: log para arquivo ou serviço externo
        ...(process.env.NODE_ENV === 'production' ? [
          new transports.File({ filename: 'logs/error.log', level: 'error' }),
          new transports.File({ filename: 'logs/combined.log' })
        ] : [])
      ]
    });
  }
  
  info(message: string, context?: LogContext) {
    this.logger.info(message, context);
  }
  
  error(message: string, error?: Error, context?: LogContext) {
    this.logger.error(message, { error: error?.stack, ...context });
  }
  
  warn(message: string, context?: LogContext) {
    this.logger.warn(message, context);
  }
  
  debug(message: string, context?: LogContext) {
    this.logger.debug(message, context);
  }
}

export const logger = new Logger();
```

#### **Error Tracking Setup**
```typescript
// src/lib/errorTracking.ts
import * as Sentry from "@sentry/node";

export function initializeErrorTracking() {
  if (process.env.NODE_ENV === 'production' && process.env.SENTRY_DSN) {
    Sentry.init({
      dsn: process.env.SENTRY_DSN,
      environment: process.env.NODE_ENV,
      tracesSampleRate: 0.1,
    });
  }
}

export function captureError(error: Error, context?: any) {
  console.error('Error captured:', error);
  
  if (process.env.NODE_ENV === 'production') {
    Sentry.captureException(error, { extra: context });
  }
}
```

### **ENVIRONMENT MANAGEMENT**

#### **Environment Variables Structure**
```bash
# .env.development
NODE_ENV=development
LOG_LEVEL=debug

# Supabase
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-key

# ASAAS (Sandbox)
ASAAS_API_KEY=asaas-sandbox-key
ASAAS_ENVIRONMENT=sandbox
ASAAS_WEBHOOK_URL=https://your-app.com/webhooks/asaas

# NFS-e Microservice
NFSE_SERVICE_URL=http://localhost:8001
NFSE_SERVICE_API_KEY=local-dev-key

# Clicksign (Sandbox)
CLICKSIGN_API_KEY=clicksign-sandbox-key
CLICKSIGN_ENVIRONMENT=sandbox
CLICKSIGN_WEBHOOK_URL=https://your-app.com/webhooks/clicksign

# Monitoring
SENTRY_DSN=https://your-sentry-dsn

# .env.production
NODE_ENV=production
LOG_LEVEL=info

# [Production values - stored in Netlify environment variables]
```

#### **Environment Validation**
```typescript
// src/lib/config.ts
import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'staging', 'production']),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Supabase
  VITE_SUPABASE_URL: z.string().url(),
  VITE_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  
  // ASAAS
  ASAAS_API_KEY: z.string().min(1),
  ASAAS_ENVIRONMENT: z.enum(['sandbox', 'production']).default('sandbox'),
  ASAAS_WEBHOOK_URL: z.string().url(),
  
  // NFS-e
  NFSE_SERVICE_URL: z.string().url(),
  
  // Monitoring
  SENTRY_DSN: z.string().url().optional(),
});

export const config = envSchema.parse(process.env);

// Validação no startup
if (!config) {
  console.error('❌ Invalid environment configuration');
  process.exit(1);
}

console.log('✅ Environment configuration validated');
```

### **DOCKER SETUP**

#### **Microservice Base Images**
```dockerfile
# docker/python-base.Dockerfile
FROM python:3.11-slim

# Install system dependencies
RUN apt-get update && apt-get install -y \
    gcc \
    libxml2-dev \
    libxslt-dev \
    && rm -rf /var/lib/apt/lists/*

# Create app user
RUN useradd --create-home --shell /bin/bash app

# Set working directory
WORKDIR /app

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Switch to non-root user
USER app

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:8000/health || exit 1
```

#### **Development Docker Compose**
```yaml
# docker-compose.dev.yml
version: '3.8'

services:
  nfse-service:
    build: 
      context: ./nfse-service
      dockerfile: ../docker/python-base.Dockerfile
    ports:
      - "8001:8000"
    environment:
      - LOG_LEVEL=debug
      - DATABASE_URL=postgresql://postgres:password@db:5432/vittasystem_dev
    volumes:
      - ./nfse-service:/app
    depends_on:
      - db
    command: uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
  
  db:
    image: postgres:15
    environment:
      POSTGRES_DB: vittasystem_dev
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: password
    ports:
      - "5432:5432"
    volumes:
      - postgres_data:/var/lib/postgresql/data
  
  redis:
    image: redis:7
    ports:
      - "6379:6379"

volumes:
  postgres_data:
```

### **CI/CD SETUP**

#### **GitHub Actions Workflow**
```yaml
# .github/workflows/ci-cd.yml
name: CI/CD Pipeline

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main, develop ]

env:
  NODE_VERSION: '18'
  PYTHON_VERSION: '3.11'

jobs:
  test-frontend:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Node.js
      uses: actions/setup-node@v4
      with:
        node-version: ${{ env.NODE_VERSION }}
        cache: 'npm'
    
    - name: Install dependencies
      run: npm ci
    
    - name: Run linter
      run: npm run lint
    
    - name: Run type check
      run: npm run type-check
    
    - name: Run tests
      run: npm run test:ci
    
    - name: Build application
      run: npm run build
      env:
        VITE_SUPABASE_URL: ${{ secrets.VITE_SUPABASE_URL }}
        VITE_SUPABASE_ANON_KEY: ${{ secrets.VITE_SUPABASE_ANON_KEY }}

  test-nfse-service:
    runs-on: ubuntu-latest
    steps:
    - uses: actions/checkout@v4
    
    - name: Setup Python
      uses: actions/setup-python@v4
      with:
        python-version: ${{ env.PYTHON_VERSION }}
    
    - name: Install dependencies
      run: |
        cd nfse-service
        pip install -r requirements.txt
        pip install pytest pytest-cov
    
    - name: Run tests
      run: |
        cd nfse-service
        pytest --cov=app tests/

  deploy-staging:
    needs: [test-frontend, test-nfse-service]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/develop'
    steps:
    - uses: actions/checkout@v4
    
    - name: Deploy to Netlify Staging
      uses: nwtgck/actions-netlify@v2.1
      with:
        publish-dir: './dist'
        production-deploy: false
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}

  deploy-production:
    needs: [test-frontend, test-nfse-service]
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/main'
    steps:
    - uses: actions/checkout@v4
    
    - name: Deploy to Netlify Production
      uses: nwtgck/actions-netlify@v2.1
      with:
        publish-dir: './dist'
        production-deploy: true
      env:
        NETLIFY_AUTH_TOKEN: ${{ secrets.NETLIFY_AUTH_TOKEN }}
        NETLIFY_SITE_ID: ${{ secrets.NETLIFY_SITE_ID }}
```

---

## ✅ **CRITÉRIOS DE ACEITE**

### **Git & Branch Strategy**
- [ ] Branch `main` protegida com review obrigatório
- [ ] Branch `develop` configurada para integração
- [ ] Template de PR criado com checklist
- [ ] Conventional commits configurado e funcionando

### **Monitoring & Logging**
- [ ] Logger estruturado funcionando em dev e prod
- [ ] Sentry configurado para error tracking
- [ ] Health checks implementados
- [ ] Logs categorizados por nível e contexto

### **Environment Management**
- [ ] Variáveis de ambiente validadas no startup
- [ ] Configurações separadas por ambiente
- [ ] Secrets seguros (não commitados)
- [ ] Documentação de configuração atualizada

### **Docker & CI/CD**
- [ ] Docker compose funcional para desenvolvimento
- [ ] GitHub Actions pipeline funcionando
- [ ] Deploy automático no Netlify staging
- [ ] Tests passando em todas as validações

---

## 📦 **ENTREGÁVEIS DA SPRINT 0**

### **DevOps & Infrastructure**
- [ ] GitHub repository configurado com proteções
- [ ] Docker setup completo (python, node, postgres)
- [ ] CI/CD pipeline funcionando
- [ ] Environment configurations validadas

### **Monitoring & Quality**
- [ ] Logger estruturado implementado
- [ ] Error tracking (Sentry) configurado  
- [ ] Health checks para todos os serviços
- [ ] Code quality tools (eslint, prettier, commitlint)

### **Documentation**
- [ ] README atualizado com setup instructions
- [ ] Environment variables documentadas
- [ ] Contributing guidelines criadas
- [ ] Architecture decision records iniciadas

---

## 🚨 **RISCOS E MITIGAÇÕES**

### **Riscos de Infrastructure**
- **CI/CD pipeline quebrado**: Testes locais obrigatórios antes de push
- **Environment inconsistency**: Validação automática de config
- **Secrets exposure**: Code review obrigatório, scanners automáticos

### **Riscos de Timeline**
- **Over-engineering na Sprint 0**: Foco apenas no essencial para as próximas sprints
- **Blocked development**: Setup paralelo enquanto desenvolve localmente

---

## 📋 **NEXT STEPS**

Após **Sprint 0** concluída, temos infraestrutura sólida para:

✅ **Sprint 1**: ASAAS + Funil de Vendas (webhooks funcionais)  
✅ **Sprint 2**: NFS-e + Assinatura Digital (microserviços deployáveis)  
✅ **Sprint 3**: Conciliação + NFe (logs estruturados)  
✅ **Sprint 4-6**: Features avançadas com qualidade enterprise

---

**🎯 Objetivo da Sprint 0**: **"Zero surpresas técnicas nas sprints funcionais"**

**Status**: Pronto para aprovação e execução imediata.
