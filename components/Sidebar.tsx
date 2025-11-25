import React from 'react';
import { ViewState, ImportStatus } from '../types';
import { LayoutDashboard, AlertTriangle, Flame, Clock, PackageCheck, List, FileText, MapPin, Trash2, Box } from 'lucide-react';

interface SidebarProps {
  currentView: ViewState;
  onChangeView: (view: ViewState) => void;
  counts: Record<string, number>;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onChangeView, counts }) => {
  
  const menuItems = [
    { id: 'HOME', label: 'Home', icon: LayoutDashboard, color: 'text-gray-500', activeColor: 'bg-slate-900 text-white' },
    { id: ImportStatus.ATRASADO, label: 'Atrasados', icon: Clock, color: 'text-red-500', activeColor: 'bg-red-50 text-red-600' },
    { id: ImportStatus.ALERTA, label: 'Alerta', icon: AlertTriangle, color: 'text-orange-500', activeColor: 'bg-orange-50 text-orange-600' },
    { id: ImportStatus.CRITICO, label: 'Crítico', icon: Flame, color: 'text-amber-500', activeColor: 'bg-amber-50 text-amber-600' },
    { id: ImportStatus.PRODUCAO, label: 'Em Produção', icon: Box, color: 'text-blue-500', activeColor: 'bg-blue-50 text-blue-600' },
    { id: ImportStatus.EMBARCADO, label: 'Embarcados', icon: PackageCheck, color: 'text-emerald-600', activeColor: 'bg-emerald-50 text-emerald-700' },
    { id: ImportStatus.NACIONAL, label: 'Nacionais', icon: MapPin, color: 'text-green-600', activeColor: 'bg-green-50 text-green-700' },
    { id: 'ALL', label: 'Todos os Itens', icon: List, color: 'text-gray-400', activeColor: 'bg-gray-100 text-gray-700' },
  ];

  return (
    <aside className="w-64 bg-white border-r border-gray-200 h-screen flex flex-col sticky top-0 font-sans shadow-sm z-20">
      {/* Header Logo Area */}
      <div 
        className="p-6 flex items-center gap-3 cursor-pointer hover:bg-gray-50 transition-colors" 
        onClick={() => onChangeView('HOME')}
        title="Voltar para Home"
      >
        <div className="bg-blue-600 p-2 rounded-lg text-white">
          <Box size={20} strokeWidth={3} />
        </div>
        <div>
          <h1 className="text-sm font-bold text-gray-900 leading-tight">Gestão</h1>
          <p className="text-xs text-gray-500">Pedidos</p>
        </div>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 px-4 py-2 space-y-1 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive = currentView === item.id;
          let count;
          
          if (item.id === 'HOME') count = null;
          else if (item.id === 'ALL') count = counts.totalImported + counts.totalNational;
          else count = counts[item.id];

          return (
            <button
              key={item.id}
              onClick={() => onChangeView(item.id as ViewState)}
              className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-all duration-200 group ${
                isActive 
                  ? `${item.activeColor} shadow-sm font-medium` 
                  : 'text-gray-600 hover:bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-3">
                <item.icon 
                  size={20} 
                  className={isActive && item.id === 'HOME' ? 'text-white' : (isActive ? 'currentColor' : item.color)} 
                  strokeWidth={2}
                />
                <span className="text-sm">{item.label}</span>
              </div>
              {count !== null && count !== undefined && count > 0 && (
                <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                  isActive 
                    ? (item.id === 'HOME' ? 'bg-white/20 text-white' : 'bg-white text-current border border-black/5') 
                    : 'bg-gray-100 text-gray-500 group-hover:bg-white group-hover:shadow-sm'
                }`}>
                  {count}
                </span>
              )}
            </button>
          );
        })}

        <div className="pt-4 mt-2">
          <button
            onClick={() => onChangeView('EXCLUIDOS')}
            className={`w-full flex items-center justify-between px-4 py-3 rounded-lg transition-colors text-sm ${
              currentView === 'EXCLUIDOS' 
                ? 'bg-red-50 text-red-700' 
                : 'text-gray-400 hover:text-red-600 hover:bg-red-50'
            }`}
          >
            <div className="flex items-center gap-3">
              <Trash2 size={18} />
              <span>Lixeira</span>
            </div>
            {counts.totalExcluded > 0 && (
              <span className="text-xs font-bold bg-gray-100 px-2 py-0.5 rounded text-gray-500">
                {counts.totalExcluded}
              </span>
            )}
          </button>
        </div>
      </nav>
      
      {/* Bottom Info Card */}
      <div className="p-4 mt-auto">
        <div className="bg-slate-50 border border-slate-100 rounded-xl p-4">
          <p className="text-xs text-slate-500 leading-relaxed">
            Dashboard de acompanhamento de pedidos nacionais e importados.
          </p>
          <div className="mt-3 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">Sistema Ativo</span>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;