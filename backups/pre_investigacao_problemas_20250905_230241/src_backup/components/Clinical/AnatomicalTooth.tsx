import React, { useState } from 'react';

export interface ToothCondition {
  id: string;
  tooth_number: number;
  surface?: string;
  condition: 'healthy' | 'caries' | 'restoration' | 'missing' | 'crown' | 'implant' | 'endodontic';
  procedure?: string;
  date_recorded: string;
  notes?: string;
}

export interface ToothProps {
  number: number;
  type: 'incisor' | 'canine' | 'premolar' | 'molar';
  position: 'upper' | 'lower';
  conditions: ToothCondition[];
  isSelected: boolean;
  onToothClick: (toothNumber: number, surface?: string) => void;
  onSurfaceClick: (toothNumber: number, surface: string) => void;
  size?: 'small' | 'medium' | 'large';
}

const AnatomicalTooth: React.FC<ToothProps> = ({
  number,
  type,
  position, // TODO: Usar position para determinar orientação do dente (superior/inferior)
  conditions,
  isSelected,
  onToothClick,
  onSurfaceClick,
  size = 'medium'
}) => {
  const [hoveredSurface, setHoveredSurface] = useState<string | null>(null);

  // Definir dimensões baseadas no tamanho
  const dimensions = {
    small: { width: 32, height: 40 },
    medium: { width: 48, height: 60 },
    large: { width: 64, height: 80 }
  };

  const { width, height } = dimensions[size];

  // Obter condição principal do dente
  const getToothCondition = (): string => {
    if (conditions.length === 0) return 'healthy';
    
    // Priorizar condições mais críticas
    const priorities = ['missing', 'implant', 'crown', 'endodontic', 'restoration', 'caries', 'healthy'];
    
    for (const priority of priorities) {
      if (conditions.some(c => c.condition === priority)) {
        return priority;
      }
    }
    
    return 'healthy';
  };

  // Obter condições por superfície
  const getSurfaceConditions = () => {
    const surfaceMap: { [key: string]: ToothCondition[] } = {};
    
    conditions.forEach(condition => {
      if (condition.surface) {
        if (!surfaceMap[condition.surface]) {
          surfaceMap[condition.surface] = [];
        }
        surfaceMap[condition.surface].push(condition);
      }
    });
    
    return surfaceMap;
  };

  // Cores para cada condição
  const conditionColors = {
    healthy: '#E8F5E8',
    caries: '#FF6B6B',
    restoration: '#4ECDC4',
    missing: '#95A5A6',
    crown: '#F39C12',
    implant: '#9B59B6',
    endodontic: '#E74C3C'
  };

  // Cores para superfícies com hover
  const getSurfaceColor = (surface: string) => {
    const surfaceConditions = getSurfaceConditions();
    const surfaceConds = surfaceConditions[surface];
    
    if (!surfaceConds || surfaceConds.length === 0) {
      return hoveredSurface === surface ? '#F8F9FA' : '#FFFFFF';
    }
    
    // Usar a condição mais crítica da superfície
    const condition = surfaceConds[0].condition;
    const baseColor = conditionColors[condition];
    
    return hoveredSurface === surface ? 
      adjustColorBrightness(baseColor, -20) : baseColor;
  };

  // Ajustar brilho da cor
  const adjustColorBrightness = (color: string, percent: number) => {
    const num = parseInt(color.replace("#", ""), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    return "#" + (0x1000000 + (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)).toString(16).slice(1);
  };

  // Renderizar diferentes tipos de dentes
  const renderToothSVG = () => {
    const mainCondition = getToothCondition();
    const strokeColor = isSelected ? '#2563EB' : '#D1D5DB';
    const strokeWidth = isSelected ? 3 : 1;

    // Dente ausente
    if (mainCondition === 'missing') {
      return (
        <g>
          <rect
            x="2"
            y="2"
            width={width - 4}
            height={height - 4}
            fill="none"
            stroke="#95A5A6"
            strokeWidth="2"
            strokeDasharray="4,4"
            rx="4"
          />
          <text
            x={width / 2}
            y={height / 2}
            textAnchor="middle"
            dominantBaseline="middle"
            fontSize="10"
            fill="#95A5A6"
          >
            X
          </text>
        </g>
      );
    }

    // SVG específico por tipo de dente
    switch (type) {
      case 'incisor':
        return renderIncisorSVG(strokeColor, strokeWidth);
      case 'canine':
        return renderCanineSVG(strokeColor, strokeWidth);
      case 'premolar':
        return renderPremolarSVG(strokeColor, strokeWidth);
      case 'molar':
        return renderMolarSVG(strokeColor, strokeWidth);
      default:
        return renderGenericToothSVG(strokeColor, strokeWidth);
    }
  };

  // Renderizar incisivo
  const renderIncisorSVG = (strokeColor: string, strokeWidth: number) => (
    <g>
      {/* Coroa */}
      <path
        d={`M ${width * 0.2} ${height * 0.1} 
            L ${width * 0.8} ${height * 0.1}
            L ${width * 0.75} ${height * 0.6}
            L ${width * 0.25} ${height * 0.6}
            Z`}
        fill={getSurfaceColor('vestibular')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('vestibular')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'vestibular');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Borda incisal */}
      <line
        x1={width * 0.2}
        y1={height * 0.1}
        x2={width * 0.8}
        y2={height * 0.1}
        stroke={getSurfaceColor('incisal')}
        strokeWidth="3"
        onMouseEnter={() => setHoveredSurface('incisal')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'incisal');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Raiz */}
      <path
        d={`M ${width * 0.25} ${height * 0.6}
            L ${width * 0.75} ${height * 0.6}
            L ${width * 0.6} ${height * 0.9}
            L ${width * 0.4} ${height * 0.9}
            Z`}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );

  // Renderizar canino
  const renderCanineSVG = (strokeColor: string, strokeWidth: number) => (
    <g>
      {/* Coroa com cúspide */}
      <path
        d={`M ${width * 0.2} ${height * 0.2}
            L ${width * 0.5} ${height * 0.05}
            L ${width * 0.8} ${height * 0.2}
            L ${width * 0.75} ${height * 0.6}
            L ${width * 0.25} ${height * 0.6}
            Z`}
        fill={getSurfaceColor('vestibular')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('vestibular')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'vestibular');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Cúspide */}
      <circle
        cx={width * 0.5}
        cy={height * 0.15}
        r="2"
        fill={getSurfaceColor('cuspide')}
        onMouseEnter={() => setHoveredSurface('cuspide')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'cuspide');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Raiz */}
      <path
        d={`M ${width * 0.25} ${height * 0.6}
            L ${width * 0.75} ${height * 0.6}
            L ${width * 0.6} ${height * 0.9}
            L ${width * 0.4} ${height * 0.9}
            Z`}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );

  // Renderizar pré-molar
  const renderPremolarSVG = (strokeColor: string, strokeWidth: number) => (
    <g>
      {/* Coroa com duas cúspides */}
      <path
        d={`M ${width * 0.15} ${height * 0.15}
            L ${width * 0.4} ${height * 0.05}
            L ${width * 0.6} ${height * 0.05}
            L ${width * 0.85} ${height * 0.15}
            L ${width * 0.8} ${height * 0.6}
            L ${width * 0.2} ${height * 0.6}
            Z`}
        fill={getSurfaceColor('oclusal')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('oclusal')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'oclusal');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Superfície vestibular */}
      <path
        d={`M ${width * 0.15} ${height * 0.15}
            L ${width * 0.2} ${height * 0.6}
            L ${width * 0.4} ${height * 0.55}
            L ${width * 0.4} ${height * 0.05}
            Z`}
        fill={getSurfaceColor('vestibular')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('vestibular')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'vestibular');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Superfície lingual */}
      <path
        d={`M ${width * 0.6} ${height * 0.05}
            L ${width * 0.6} ${height * 0.55}
            L ${width * 0.8} ${height * 0.6}
            L ${width * 0.85} ${height * 0.15}
            Z`}
        fill={getSurfaceColor('lingual')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('lingual')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'lingual');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Raiz */}
      <path
        d={`M ${width * 0.2} ${height * 0.6}
            L ${width * 0.8} ${height * 0.6}
            L ${width * 0.65} ${height * 0.9}
            L ${width * 0.35} ${height * 0.9}
            Z`}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );

  // Renderizar molar
  const renderMolarSVG = (strokeColor: string, strokeWidth: number) => (
    <g>
      {/* Superfície oclusal */}
      <ellipse
        cx={width * 0.5}
        cy={height * 0.25}
        rx={width * 0.35}
        ry={height * 0.15}
        fill={getSurfaceColor('oclusal')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('oclusal')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'oclusal');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Superfície mesial */}
      <path
        d={`M ${width * 0.15} ${height * 0.25}
            L ${width * 0.2} ${height * 0.6}
            L ${width * 0.35} ${height * 0.58}
            L ${width * 0.3} ${height * 0.25}
            Z`}
        fill={getSurfaceColor('mesial')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('mesial')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'mesial');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Superfície distal */}
      <path
        d={`M ${width * 0.7} ${height * 0.25}
            L ${width * 0.65} ${height * 0.58}
            L ${width * 0.8} ${height * 0.6}
            L ${width * 0.85} ${height * 0.25}
            Z`}
        fill={getSurfaceColor('distal')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('distal')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'distal');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Superfície vestibular */}
      <path
        d={`M ${width * 0.3} ${height * 0.25}
            L ${width * 0.35} ${height * 0.58}
            L ${width * 0.65} ${height * 0.58}
            L ${width * 0.7} ${height * 0.25}
            Z`}
        fill={getSurfaceColor('vestibular')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        onMouseEnter={() => setHoveredSurface('vestibular')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'vestibular');
        }}
        className="tooth-surface-clickable"
      />
      
      {/* Raízes múltiplas */}
      <path
        d={`M ${width * 0.2} ${height * 0.6}
            L ${width * 0.35} ${height * 0.58}
            L ${width * 0.3} ${height * 0.9}
            L ${width * 0.25} ${height * 0.9}
            Z`}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
      <path
        d={`M ${width * 0.65} ${height * 0.58}
            L ${width * 0.8} ${height * 0.6}
            L ${width * 0.75} ${height * 0.9}
            L ${width * 0.7} ${height * 0.9}
            Z`}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );

  // Renderizar dente genérico (fallback)
  const renderGenericToothSVG = (strokeColor: string, strokeWidth: number) => (
    <g>
      <rect
        x="4"
        y="4"
        width={width - 8}
        height={height * 0.6}
        fill={getSurfaceColor('vestibular')}
        stroke={strokeColor}
        strokeWidth={strokeWidth}
        rx="4"
        onMouseEnter={() => setHoveredSurface('vestibular')}
        onMouseLeave={() => setHoveredSurface(null)}
        onClick={(e) => {
          e.stopPropagation();
          onSurfaceClick(number, 'vestibular');
        }}
        className="tooth-surface-clickable"
      />
      <rect
        x="8"
        y={height * 0.6}
        width={width - 16}
        height={height * 0.3}
        fill="#F8F9FA"
        stroke={strokeColor}
        strokeWidth={strokeWidth}
      />
    </g>
  );

  return (
    <div className="flex flex-col items-center">
      {/* Número do dente */}
      <div className="text-xs font-medium text-gray-600 mb-1">
        {number}
      </div>
      
      {/* SVG do dente */}
      <div 
        className={`relative cursor-pointer transition-transform duration-200 ${
          isSelected ? 'scale-110' : 'hover:scale-105'
        }`}
        onClick={() => onToothClick(number)}
      >
        <svg
          width={width}
          height={height}
          viewBox={`0 0 ${width} ${height}`}
          className="drop-shadow-sm"
        >
          {renderToothSVG()}
        </svg>
        
        {/* Indicadores de condição */}
        {conditions.length > 0 && (
          <div className="absolute -top-1 -right-1">
            <div className={`w-3 h-3 rounded-full border-2 border-white ${
              conditions.some(c => c.condition === 'caries') ? 'bg-red-500' :
              conditions.some(c => c.condition === 'restoration') ? 'bg-teal-500' :
              conditions.some(c => c.condition === 'endodontic') ? 'bg-red-600' :
              conditions.some(c => c.condition === 'crown') ? 'bg-orange-500' :
              conditions.some(c => c.condition === 'implant') ? 'bg-purple-500' :
              'bg-green-500'
            }`} />
          </div>
        )}
      </div>
      
      {/* Tooltip com informações */}
      {hoveredSurface && (
        <div className="absolute z-10 mt-2 p-2 bg-gray-900 text-white text-xs rounded shadow-lg pointer-events-none">
          Dente {number} - {hoveredSurface}
          {conditions.length > 0 && (
            <div className="mt-1">
              {conditions.map((condition, index) => (
                <div key={index} className="text-xs">
                  {condition.condition}: {condition.procedure || 'Não especificado'}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default AnatomicalTooth;
