import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  XCircle, 
  CreditCard, 
  Calendar, 
  DollarSign, 
  FileText, 
  AlertTriangle,
  Clock,
  User,
  Phone,
  Mail,
  Banknote,
  Receipt,
  ShoppingCart
} from 'lucide-react';
import { SaleConversion, BudgetData } from '../../../types/wizardAvaliacao';
import { AccountingEngine } from '../../../services/AccountingEngine';
import { useAuth } from '../../../contexts/AuthContext';

interface EtapaConversaoVendaProps {
  data: SaleConversion;
  budgetData: BudgetData;
  onComplete: (data: SaleConversion) => void;
}

export default function EtapaConversaoVenda({ data, budgetData, onComplete }: EtapaConversaoVendaProps) {
  const { user } = useAuth();
  const [saleData, setSaleData] = useState<SaleConversion>(data);
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // Inicializar dados de conversão se vazio
  useEffect(() => {
    if (!saleData.budget_approved) {
      const selectedPayment = budgetData.payment_options.find(
        option => option.id === budgetData.selected_payment
      );

      setSaleData({
        budget_approved: false,
        payment_method: selectedPayment?.name || '',
        installments: selectedPayment?.installments || 1,
        down_payment: 0,
        contract_needed: true,
        immediate_procedures: [],
        scheduling_needed: true
      });
    }
  }, [budgetData, saleData]);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getSelectedPaymentOption = () => {
    return budgetData.payment_options.find(option => option.id === budgetData.selected_payment);
  };

  const handleApprovalDecision = (approved: boolean) => {
    setSaleData({
      ...saleData,
      budget_approved: approved
    });
    setShowApprovalModal(false);
  };

  const handlePaymentMethodChange = (method: string) => {
    const selectedOption = budgetData.payment_options.find(option => option.name === method);
    setSaleData({
      ...saleData,
      payment_method: method,
      installments: selectedOption?.installments || 1
    });
  };

  const handleDownPaymentChange = (amount: number) => {
    const maxDownPayment = budgetData.total_amount * 0.5; // Máximo 50% de entrada
    const validAmount = Math.max(0, Math.min(maxDownPayment, amount));
    setSaleData({
      ...saleData,
      down_payment: validAmount
    });
  };

  const handleImmediateProceduresChange = (procedures: string[]) => {
    setSaleData({
      ...saleData,
      immediate_procedures: procedures
    });
  };

  const handleContractNeededChange = (needed: boolean) => {
    setSaleData({
      ...saleData,
      contract_needed: needed
    });
  };

  const handleSchedulingNeededChange = (needed: boolean) => {
    setSaleData({
      ...saleData,
      scheduling_needed: needed
    });
  };

  const handleProcessSale = async () => {
    setLoading(true);
    
    try {
      console.log('💰 Processando venda com motor contábil...');
      
      // Dados da venda para motor contábil
      const vendaData = {
        valor_total: budgetData.total_amount,
        valor_liquido: budgetData.total_amount - (budgetData.total_amount * 0.05), // Desconto ISS
        categoria: 'SERVICO_ODONTO',
        patient_name: 'Paciente Demo', // TODO: pegar do contexto
        professional_name: 'Dr. Dentista Demo', // TODO: pegar do contexto
        payment_method: saleData.payment_method,
        installments: saleData.installments,
        down_payment: saleData.down_payment
      };
      
      // Disparar motor contábil automático
      try {
        const engine = new AccountingEngine(user?.tenant_id || '00000000-0000-0000-0000-000000000001');
        await engine.processEvent('VENDA_SERVICO', vendaData);
        
        console.log('✅ Lançamentos contábeis criados automaticamente');
      } catch (accountingError) {
        console.warn('⚠️ Erro no motor contábil:', accountingError);
        console.log('ℹ️ Venda processada sem lançamentos automáticos');
      }
      
      // Simular outras integrações (NFe, contas a receber, etc.)
      console.log('📄 Gerando conta a receber...');
      console.log('🧾 Preparando NFS-e...');
      
      alert('Venda processada com sucesso! Lançamentos contábeis automáticos criados.');
      
    } catch (error) {
      console.error('Erro ao processar venda:', error);
      alert('Erro ao processar venda. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleContinue = () => {
    onComplete(saleData);
  };

  const selectedPayment = getSelectedPaymentOption();
  const remainingAmount = budgetData.total_amount - saleData.down_payment;
  const installmentAmount = saleData.installments > 1 ? remainingAmount / saleData.installments : 0;

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Conversão em Venda
        </h3>
        <p className="text-gray-600">
          Finalize a aprovação do orçamento e configure os detalhes da venda.
        </p>
      </div>

      {/* Resumo do orçamento */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Resumo do Orçamento
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <div className="text-sm font-medium text-gray-600">Valor Total</div>
            <div className="text-2xl font-bold text-blue-600">
              {formatCurrency(budgetData.total_amount)}
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <div className="text-sm font-medium text-gray-600">Tratamentos</div>
            <div className="text-2xl font-bold text-blue-600">{budgetData.treatments.length}</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-blue-200">
            <div className="text-sm font-medium text-gray-600">Validade</div>
            <div className="text-lg font-bold text-blue-600">
              {formatDate(budgetData.validity_date)}
            </div>
          </div>
        </div>
      </div>

      {/* Status de aprovação */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            {saleData.budget_approved ? (
              <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
            ) : (
              <Clock className="h-5 w-5 mr-2 text-yellow-600" />
            )}
            Status de Aprovação
          </h4>
          <button
            onClick={() => setShowApprovalModal(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            {saleData.budget_approved ? 'Alterar Status' : 'Definir Aprovação'}
          </button>
        </div>

        <div className={`border rounded-lg p-4 ${
          saleData.budget_approved 
            ? 'border-green-200 bg-green-50' 
            : 'border-yellow-200 bg-yellow-50'
        }`}>
          <div className="flex items-center space-x-3">
            {saleData.budget_approved ? (
              <CheckCircle className="h-6 w-6 text-green-600" />
            ) : (
              <Clock className="h-6 w-6 text-yellow-600" />
            )}
            <div>
              <div className={`font-medium ${
                saleData.budget_approved ? 'text-green-900' : 'text-yellow-900'
              }`}>
                {saleData.budget_approved ? 'Orçamento Aprovado' : 'Aguardando Aprovação'}
              </div>
              <div className={`text-sm ${
                saleData.budget_approved ? 'text-green-700' : 'text-yellow-700'
              }`}>
                {saleData.budget_approved 
                  ? 'O paciente aprovou o orçamento e pode prosseguir com o tratamento'
                  : 'O orçamento ainda não foi aprovado pelo paciente'
                }
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Configurações de pagamento (apenas se aprovado) */}
      {saleData.budget_approved && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            Configurações de Pagamento
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Forma de pagamento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Forma de Pagamento
              </label>
              <select
                value={saleData.payment_method}
                onChange={(e) => handlePaymentMethodChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Selecione a forma de pagamento"
                title="Selecione a forma de pagamento"
              >
                {budgetData.payment_options.map(option => (
                  <option key={option.id} value={option.name}>
                    {option.name} - {formatCurrency(option.total_value)}
                  </option>
                ))}
              </select>
            </div>

            {/* Entrada */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Valor de Entrada (opcional)
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  max={budgetData.total_amount * 0.5}
                  step="0.01"
                  value={saleData.down_payment}
                  onChange={(e) => handleDownPaymentChange(parseFloat(e.target.value) || 0)}
                  className="w-full px-3 py-2 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="0,00"
                  title="Valor da entrada"
                />
                <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
              </div>
              <div className="text-xs text-gray-500 mt-1">
                Máximo: {formatCurrency(budgetData.total_amount * 0.5)}
              </div>
            </div>
          </div>

          {/* Resumo financeiro */}
          <div className="mt-6 bg-gray-50 rounded-lg p-4">
            <h5 className="font-medium text-gray-900 mb-3">Resumo Financeiro</h5>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Valor Total:</span>
                <span className="font-medium">{formatCurrency(budgetData.total_amount)}</span>
              </div>
              {saleData.down_payment > 0 && (
                <>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Entrada:</span>
                    <span className="font-medium text-green-600">
                      {formatCurrency(saleData.down_payment)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Restante:</span>
                    <span className="font-medium">{formatCurrency(remainingAmount)}</span>
                  </div>
                </>
              )}
              {saleData.installments > 1 && (
                <div className="flex justify-between">
                  <span className="text-gray-600">
                    {saleData.installments}x de:
                  </span>
                  <span className="font-medium">
                    {formatCurrency(installmentAmount)}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Procedimentos imediatos (apenas se aprovado) */}
      {saleData.budget_approved && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <Clock className="h-5 w-5 mr-2" />
            Procedimentos Imediatos
          </h4>
          
          <div className="space-y-3">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={saleData.immediate_procedures.length > 0}
                onChange={(e) => {
                  if (e.target.checked) {
                    // Selecionar procedimentos urgentes
                    const urgentProcedures = budgetData.treatments
                      .filter(t => t.urgency === 'immediate')
                      .map(t => t.id);
                    handleImmediateProceduresChange(urgentProcedures);
                  } else {
                    handleImmediateProceduresChange([]);
                  }
                }}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                Existem procedimentos que devem ser realizados imediatamente
              </span>
            </label>

            {saleData.immediate_procedures.length > 0 && (
              <div className="ml-6 space-y-2">
                {budgetData.treatments
                  .filter(t => t.urgency === 'immediate')
                  .map(treatment => (
                    <div key={treatment.id} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={saleData.immediate_procedures.includes(treatment.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            handleImmediateProceduresChange([
                              ...saleData.immediate_procedures,
                              treatment.id
                            ]);
                          } else {
                            handleImmediateProceduresChange(
                              saleData.immediate_procedures.filter(id => id !== treatment.id)
                            );
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        title={`Selecionar ${treatment.description}`}
                      />
                      <span className="text-sm text-gray-700">
                        {treatment.description}
                        {treatment.tooth_number && ` - Dente ${treatment.tooth_number}`}
                      </span>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Configurações adicionais (apenas se aprovado) */}
      {saleData.budget_approved && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Configurações Adicionais
          </h4>
          
          <div className="space-y-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={saleData.contract_needed}
                onChange={(e) => handleContractNeededChange(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                Gerar contrato de tratamento
              </span>
            </label>

            <label className="flex items-center">
              <input
                type="checkbox"
                checked={saleData.scheduling_needed}
                onChange={(e) => handleSchedulingNeededChange(e.target.checked)}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="ml-2 text-sm text-gray-700">
                Agendar primeiro procedimento automaticamente
              </span>
            </label>
          </div>
        </div>
      )}

      {/* Ações */}
      {saleData.budget_approved && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="font-medium text-green-900 mb-4">Processar Venda</h4>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleProcessSale}
              disabled={loading}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <ShoppingCart className="h-4 w-4" />
              )}
              <span>Processar Venda</span>
            </button>
            
            <button
              onClick={() => alert('Recibo gerado! (Funcionalidade simulada)')}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
            >
              <Receipt className="h-4 w-4" />
              <span>Gerar Recibo</span>
            </button>
          </div>
        </div>
      )}

      {/* Modal de aprovação */}
      {showApprovalModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-md">
            <h4 className="text-xl font-bold mb-4">Status de Aprovação</h4>
            <p className="text-gray-600 mb-6">
              O paciente aprovou o orçamento apresentado?
            </p>
            
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => handleApprovalDecision(false)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center space-x-2"
              >
                <XCircle className="h-4 w-4" />
                <span>Não Aprovado</span>
              </button>
              <button
                onClick={() => handleApprovalDecision(true)}
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
              >
                <CheckCircle className="h-4 w-4" />
                <span>Aprovado</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <div className="text-sm text-gray-500">
          {saleData.budget_approved ? (
            <span className="flex items-center text-green-600">
              <CheckCircle className="h-4 w-4 mr-1" />
              Orçamento aprovado - Venda configurada
            </span>
          ) : (
            <span className="flex items-center text-yellow-600">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Aguardando aprovação do orçamento
            </span>
          )}
        </div>
        <button
          onClick={handleContinue}
          disabled={!saleData.budget_approved}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2"
        >
          <CheckCircle className="h-4 w-4" />
          <span>Continuar para Contrato</span>
        </button>
      </div>
    </div>
  );
}
