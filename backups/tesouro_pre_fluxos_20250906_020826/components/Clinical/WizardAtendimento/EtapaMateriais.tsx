import React, { useState, useEffect } from 'react';
import { Package, Plus, X, Calculator, Search } from 'lucide-react';

interface Material {
  id: string;
  name: string;
  quantity: number;
  batch: string;
  cost: number;
}

interface MaterialsData {
  materialsUsed: Material[];
  totalCost: number;
}

interface EtapaMaterialsProps {
  data: MaterialsData;
  appointmentId: string;
  patientId: string;
  onComplete: (data: MaterialsData) => void;
  onPrevious?: () => void;
}

export default function EtapaMateriais({
  data,
  appointmentId,
  patientId,
  onComplete,
  onPrevious
}: EtapaMaterialsProps) {
  const [materialsData, setMaterialsData] = useState<MaterialsData>(data);
  const [searchTerm, setSearchTerm] = useState('');
  const [availableMaterials, setAvailableMaterials] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Mock de materiais disponíveis
  const mockMaterials = [
    { id: '1', name: 'Resina Composta A2', unitCost: 15.50, stock: 25, batch: 'RC2024001' },
    { id: '2', name: 'Anestésico Lidocaína 2%', unitCost: 8.30, stock: 50, batch: 'LID2024002' },
    { id: '3', name: 'Algodão Estéril', unitCost: 2.10, stock: 100, batch: 'ALG2024003' },
    { id: '4', name: 'Fio de Sutura 4-0', unitCost: 12.80, stock: 30, batch: 'SUT2024004' },
    { id: '5', name: 'Cimento de Ionômero', unitCost: 22.40, stock: 15, batch: 'ION2024005' },
    { id: '6', name: 'Pasta Profilática', unitCost: 18.90, stock: 20, batch: 'PRO2024006' },
    { id: '7', name: 'Flúor Gel 1.23%', unitCost: 25.60, stock: 12, batch: 'FLU2024007' },
    { id: '8', name: 'Ácido Fosfórico 37%', unitCost: 16.70, stock: 18, batch: 'ACF2024008' },
    { id: '9', name: 'Adesivo Dentinário', unitCost: 35.20, stock: 8, batch: 'ADE2024009' },
    { id: '10', name: 'Gaze Estéril', unitCost: 1.80, stock: 200, batch: 'GAZ2024010' }
  ];

  useEffect(() => {
    loadAvailableMaterials();
  }, []);

  useEffect(() => {
    calculateTotalCost();
  }, [materialsData.materialsUsed]);

  const loadAvailableMaterials = async () => {
    try {
      setLoading(true);
      // TODO: Carregar materiais do estoque
      setAvailableMaterials(mockMaterials);
    } catch (error) {
      console.error('Erro ao carregar materiais:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculateTotalCost = () => {
    const total = materialsData.materialsUsed.reduce((sum, material) => {
      return sum + (material.cost * material.quantity);
    }, 0);

    setMaterialsData(prev => ({
      ...prev,
      totalCost: total
    }));
  };

  const addMaterial = (materialInfo: any, quantity: number) => {
    const newMaterial: Material = {
      id: materialInfo.id,
      name: materialInfo.name,
      quantity: quantity,
      batch: materialInfo.batch,
      cost: materialInfo.unitCost
    };

    setMaterialsData(prev => ({
      ...prev,
      materialsUsed: [...prev.materialsUsed, newMaterial]
    }));
  };

  const updateMaterialQuantity = (index: number, quantity: number) => {
    if (quantity <= 0) {
      removeMaterial(index);
      return;
    }

    setMaterialsData(prev => ({
      ...prev,
      materialsUsed: prev.materialsUsed.map((material, i) => 
        i === index ? { ...material, quantity } : material
      )
    }));
  };

  const removeMaterial = (index: number) => {
    setMaterialsData(prev => ({
      ...prev,
      materialsUsed: prev.materialsUsed.filter((_, i) => i !== index)
    }));
  };

  const filteredMaterials = availableMaterials.filter(material =>
    material.name.toLowerCase().includes(searchTerm.toLowerCase()) &&
    !materialsData.materialsUsed.some(used => used.id === material.id)
  );

  const handleContinue = () => {
    onComplete(materialsData);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Registro de Materiais Utilizados
        </h3>
        <p className="text-gray-600">
          Registre todos os materiais utilizados durante o procedimento para controle de estoque e custos
        </p>
      </div>

      {/* Busca de Materiais */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Search className="h-5 w-5 mr-2" />
          Buscar Materiais
        </h4>

        <div className="relative mb-4">
          <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar materiais por nome..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>

        <div className="grid gap-3 max-h-60 overflow-y-auto">
          {filteredMaterials.map((material) => (
            <MaterialCard
              key={material.id}
              material={material}
              onAdd={addMaterial}
            />
          ))}
        </div>

        {filteredMaterials.length === 0 && searchTerm && (
          <p className="text-gray-500 text-center py-4">
            Nenhum material encontrado para "{searchTerm}"
          </p>
        )}
      </div>

      {/* Materiais Utilizados */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Package className="h-5 w-5 mr-2" />
          Materiais Utilizados
        </h4>

        {materialsData.materialsUsed.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Package className="h-12 w-12 mx-auto mb-3 text-gray-300" />
            <p>Nenhum material registrado ainda</p>
            <p className="text-sm">Use a busca acima para adicionar materiais</p>
          </div>
        ) : (
          <div className="space-y-3">
            {materialsData.materialsUsed.map((material, index) => (
              <div
                key={index}
                className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-lg p-3"
              >
                <div className="flex-1">
                  <h5 className="font-medium text-gray-900">{material.name}</h5>
                  <div className="text-sm text-gray-600">
                    <span>Lote: {material.batch}</span>
                    <span className="ml-4">Custo unitário: R$ {material.cost.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <div className="flex items-center space-x-2">
                    <label className="text-sm text-gray-600">Qtd:</label>
                    <input
                      type="number"
                      min="1"
                      value={material.quantity}
                      onChange={(e) => updateMaterialQuantity(index, parseInt(e.target.value) || 1)}
                      className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      title="Quantidade do material"
                      aria-label="Quantidade"
                    />
                  </div>
                  
                  <div className="text-sm font-medium text-gray-900">
                    R$ {(material.cost * material.quantity).toFixed(2)}
                  </div>
                  
                  <button
                    onClick={() => removeMaterial(index)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                    title="Remover material"
                    aria-label="Remover material"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Resumo de Custos */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-4 flex items-center">
          <Calculator className="h-5 w-5 mr-2" />
          Resumo de Custos
        </h4>

        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-blue-700">Total de itens:</span>
            <span className="text-blue-800 font-medium">
              {materialsData.materialsUsed.reduce((sum, m) => sum + m.quantity, 0)}
            </span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-blue-700">Tipos de materiais:</span>
            <span className="text-blue-800 font-medium">
              {materialsData.materialsUsed.length}
            </span>
          </div>
          <hr className="border-blue-200" />
          <div className="flex justify-between text-lg font-semibold">
            <span className="text-blue-900">Custo Total:</span>
            <span className="text-blue-900">
              R$ {materialsData.totalCost.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Ações */}
      <div className="flex justify-between">
        {onPrevious && (
          <button
            onClick={onPrevious}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Voltar
          </button>
        )}
        <button
          onClick={handleContinue}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors ml-auto"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}

// Componente para card de material
interface MaterialCardProps {
  material: any;
  onAdd: (material: any, quantity: number) => void;
}

function MaterialCard({ material, onAdd }: MaterialCardProps) {
  const [quantity, setQuantity] = useState(1);

  const handleAdd = () => {
    onAdd(material, quantity);
    setQuantity(1);
  };

  return (
    <div className="flex items-center justify-between border border-gray-200 rounded-lg p-3 hover:bg-gray-50 transition-colors">
      <div className="flex-1">
        <h5 className="font-medium text-gray-900">{material.name}</h5>
        <div className="text-sm text-gray-600">
          <span>Estoque: {material.stock}</span>
          <span className="ml-4">Lote: {material.batch}</span>
          <span className="ml-4">R$ {material.unitCost.toFixed(2)}/unid</span>
        </div>
      </div>
      
      <div className="flex items-center space-x-2">
        <input
          type="number"
          min="1"
          max={material.stock}
          value={quantity}
          onChange={(e) => setQuantity(parseInt(e.target.value) || 1)}
          className="w-16 px-2 py-1 border border-gray-300 rounded text-center focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          title="Quantidade a usar"
          aria-label="Quantidade a usar"
        />
        <button
          onClick={handleAdd}
          disabled={material.stock === 0}
          className="px-3 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded transition-colors flex items-center space-x-1"
        >
          <Plus className="h-4 w-4" />
          <span>Usar</span>
        </button>
      </div>
    </div>
  );
}
