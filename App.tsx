import React, { useState, useMemo } from 'react';
import Sidebar from './components/Sidebar';
import DashboardHome from './components/DashboardHome';
import DataTable from './components/DataTable';
import { processExcelData, saveShippedItem, removeShippedItem, calculateStatus, saveExcludedItem, removeExcludedItem } from './services/importLogic';
import { ImportItem, ImportStatus, ViewState, DashboardStats } from './types';
import { UploadCloud, FileSpreadsheet, Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [items, setItems] = useState<ImportItem[]>([]);
  const [view, setView] = useState<ViewState>('HOME');
  const [isLoading, setIsLoading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);

  // Filter out excluded items for general stats and dashboard view
  const activeItems = useMemo(() => items.filter(i => !i.isExcluded), [items]);
  const excludedItems = useMemo(() => items.filter(i => i.isExcluded), [items]);

  // Calculate Stats derived from ACTIVE items only
  const stats: DashboardStats = useMemo(() => {
    const initial = {
      totalImported: 0,
      totalNational: 0,
      atrasado: 0,
      critico: 0,
      alerta: 0,
      producao: 0,
      embarcado: 0,
      followUpNeeded: 0
    };

    return activeItems.reduce((acc, item) => {
      if (item.status === ImportStatus.NACIONAL) {
        acc.totalNational++;
      } else {
        acc.totalImported++;
        // Count by Status for Imported
        if (item.status === ImportStatus.ATRASADO) acc.atrasado++;
        if (item.status === ImportStatus.CRITICO) acc.critico++;
        if (item.status === ImportStatus.ALERTA) acc.alerta++;
        if (item.status === ImportStatus.PRODUCAO) acc.producao++;
        if (item.status === ImportStatus.EMBARCADO) acc.embarcado++;

        // Follow up Logic: Critico or Alerta (and not shipped)
        if (item.status === ImportStatus.CRITICO || item.status === ImportStatus.ALERTA) {
          acc.followUpNeeded++;
        }
      }
      return acc;
    }, initial);
  }, [activeItems]);

  // Counts for Sidebar
  const sidebarCounts = useMemo(() => ({
    [ImportStatus.ATRASADO]: stats.atrasado,
    [ImportStatus.CRITICO]: stats.critico,
    [ImportStatus.ALERTA]: stats.alerta,
    [ImportStatus.PRODUCAO]: stats.producao,
    [ImportStatus.EMBARCADO]: stats.embarcado,
    [ImportStatus.NACIONAL]: stats.totalNational,
    totalImported: stats.totalImported,
    totalNational: stats.totalNational,
    totalExcluded: excludedItems.length
  }), [stats, excludedItems]);

  // File Upload Handler
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsLoading(true);
    setFileName(file.name);
    
    try {
      const data = await processExcelData(file);
      setItems(data);
      setView('HOME'); // Reset to home on new upload
    } catch (error) {
      console.error("Error processing file", error);
      alert("Erro ao processar planilha. Verifique o formato.");
    } finally {
      setIsLoading(false);
    }
  };

  // Mark as Shipped Handler (Imported only)
  const handleMarkShipped = (id: string) => {
    saveShippedItem(id);
    setItems(prev => prev.map(item => {
      if (item.id === id && item.status !== ImportStatus.NACIONAL) {
        return {
          ...item,
          status: ImportStatus.EMBARCADO,
          DATA_CHECK_EMBARQUE: new Date().toISOString()
        };
      }
      return item;
    }));
  };

  // Unmark Shipped Handler
  const handleUnmarkShipped = (id: string) => {
    removeShippedItem(id);
    setItems(prev => prev.map(item => {
      if (item.id === id && item.status === ImportStatus.EMBARCADO) {
        return {
          ...item,
          status: calculateStatus(item.DIAS_PARA_NECESS),
          DATA_CHECK_EMBARQUE: undefined
        };
      }
      return item;
    }));
  };

  // Exclude Item Handler
  const handleExclude = (id: string) => {
    saveExcludedItem(id);
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, isExcluded: true };
      }
      return item;
    }));
  };

  // Restore Item Handler
  const handleRestore = (id: string) => {
    removeExcludedItem(id);
    setItems(prev => prev.map(item => {
      if (item.id === id) {
        return { ...item, isExcluded: false };
      }
      return item;
    }));
  };

  // Get items for current view
  const displayedItems = useMemo(() => {
    if (view === 'HOME') return [];
    
    // Special Case: Excluded view shows ONLY excluded items
    if (view === 'EXCLUIDOS') return excludedItems;

    // General Views show ONLY active items
    if (view === 'ALL') return activeItems;
    
    return activeItems.filter(item => item.status === view);
  }, [view, activeItems, excludedItems]);

  // Get Title for Table
  const getTableTitle = () => {
    switch (view) {
      case 'ALL': return 'Todos os Itens';
      case ImportStatus.ATRASADO: return 'Itens Importados - Atrasados';
      case ImportStatus.CRITICO: return 'Itens Importados - Críticos (<35 dias)';
      case ImportStatus.ALERTA: return 'Itens Importados - Alerta Follow-up (35-60 dias)';
      case ImportStatus.PRODUCAO: return 'Itens Importados - Em Produção';
      case ImportStatus.EMBARCADO: return 'Histórico de Embarcados';
      case ImportStatus.NACIONAL: return 'Itens Nacionais (Sem Follow-up)';
      case 'EXCLUIDOS': return 'Gerenciar Itens Excluídos';
      default: return 'Itens';
    }
  };

  const isNationalView = view === ImportStatus.NACIONAL;
  const isExcludedView = view === 'EXCLUIDOS';

  return (
    <div className="flex min-h-screen bg-[#F8FAFC] font-sans text-gray-900">
      {/* Sidebar */}
      <Sidebar currentView={view} onChangeView={setView} counts={sidebarCounts} />

      {/* Main Content */}
      <main className="flex-1 overflow-hidden flex flex-col relative">
        {/* Top Bar */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-8 shadow-sm shrink-0 z-10">
          <div className="flex flex-col">
            <h2 className="font-semibold text-gray-800">
              {fileName || 'Visão Geral'}
            </h2>
            {fileName && <span className="text-xs text-green-600 font-medium">Arquivo Ativo</span>}
          </div>
          
          {/* Upload Button Area */}
          <div className="flex items-center gap-4">
            <label className="cursor-pointer bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 transition-all shadow-md shadow-blue-100 active:scale-95">
              {isLoading ? <Loader2 className="animate-spin" size={18} /> : <UploadCloud size={18} />}
              <span className="text-sm font-medium">Importar Excel</span>
              <input 
                type="file" 
                accept=".xlsx, .xls" 
                className="hidden" 
                onChange={handleFileUpload} 
              />
            </label>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-auto p-8 bg-[#F8FAFC]">
          {items.length === 0 ? (
            // Empty State
            <div className="h-full flex flex-col items-center justify-center text-center text-gray-400">
              <div className="bg-white p-12 rounded-2xl shadow-sm border border-gray-100 flex flex-col items-center">
                <div className="bg-blue-50 p-6 rounded-full mb-6">
                  <FileSpreadsheet size={48} className="text-blue-500" />
                </div>
                <h3 className="text-xl font-bold text-gray-800 mb-2">Nenhum dado carregado</h3>
                <p className="max-w-md text-gray-500 mb-6">
                  Importe sua planilha .xlsx contendo as colunas: <br/>
                  <span className="font-mono text-xs bg-gray-100 p-1.5 rounded mt-2 inline-block text-gray-600">NUMERO_PO, NUMERO_PC, NECESS_PC, RAZAO_FORNEC</span>
                </p>
              </div>
            </div>
          ) : (
            // View Logic
            <>
              {view === 'HOME' ? (
                <DashboardHome stats={stats} allItems={activeItems} onNavigate={setView} />
              ) : (
                <DataTable 
                  items={displayedItems} 
                  onMarkShipped={handleMarkShipped}
                  onUnmarkShipped={handleUnmarkShipped}
                  onExclude={handleExclude}
                  onRestore={handleRestore}
                  title={getTableTitle()}
                  isNationalView={isNationalView}
                  isExcludedView={isExcludedView}
                />
              )}
            </>
          )}
        </div>
      </main>
    </div>
  );
};

export default App;