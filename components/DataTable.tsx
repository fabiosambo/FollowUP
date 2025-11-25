import React, { useState, useMemo } from 'react';
import { ImportItem, ImportStatus } from '../types';
import { StatusBadge } from './StatusBadge';
import { format } from 'date-fns';
import { Search, Check, Undo2, Trash2, RefreshCw } from 'lucide-react';

interface Props {
  items: ImportItem[];
  onMarkShipped: (id: string) => void;
  onUnmarkShipped: (id: string) => void;
  onExclude: (id: string) => void;
  onRestore: (id: string) => void;
  title: string;
  isNationalView?: boolean;
  isExcludedView?: boolean;
}

const DataTable: React.FC<Props> = ({ items, onMarkShipped, onUnmarkShipped, onExclude, onRestore, title, isNationalView, isExcludedView }) => {
  const [searchTerm, setSearchTerm] = useState('');

  const filteredItems = useMemo(() => {
    return items.filter(item => 
      String(item.NUMERO_PO).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.NUMERO_PC).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.RAZAO_FORNEC).toLowerCase().includes(searchTerm.toLowerCase()) ||
      String(item.DESCR_PROD).toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [items, searchTerm]);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 flex flex-col h-[calc(100vh-120px)]">
      {/* Table Header & Toolbar */}
      <div className="p-5 border-b border-gray-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
          {title} <span className="text-gray-400 text-sm font-normal">({filteredItems.length} itens)</span>
        </h2>
        <div className="relative w-full sm:w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text"
            placeholder="Buscar PO, PC, Fornecedor..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>
      </div>

      {/* Table Content */}
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 sticky top-0 z-10">
            <tr>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PC</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">PO</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Fornecedor</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Produto</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Vol</th>
              <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Necessidade</th>
              
              {(!isNationalView || isExcludedView) && (
                <>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-center">Dias</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="py-3 px-4 text-xs font-semibold text-gray-500 uppercase tracking-wider text-right">Ações</th>
                </>
              )}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {filteredItems.length === 0 ? (
              <tr>
                <td colSpan={isNationalView ? 6 : 9} className="py-12 text-center text-gray-400">
                  Nenhum item encontrado nesta categoria.
                </td>
              </tr>
            ) : (
              filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50 transition-colors group text-sm">
                  <td className="py-3 px-4 text-gray-900 font-medium">{item.NUMERO_PC}</td>
                  <td className="py-3 px-4 text-gray-600">{item.NUMERO_PO}</td>
                  <td className="py-3 px-4 text-gray-600 truncate max-w-[150px]" title={item.RAZAO_FORNEC}>{item.RAZAO_FORNEC}</td>
                  <td className="py-3 px-4 text-gray-600 truncate max-w-[200px]" title={item.DESCR_PROD}>{item.DESCR_PROD}</td>
                  <td className="py-3 px-4 text-gray-600">{item.VOLUME_PC}</td>
                  <td className="py-3 px-4 text-gray-600">
                    {format(item.NECESS_PC, 'dd/MM/yyyy')}
                  </td>
                  
                  {(!isNationalView || isExcludedView) && (
                    <>
                      <td className="py-3 px-4 text-center">
                        {!isNationalView && (
                          <span className={`font-bold ${item.DIAS_PARA_NECESS < 0 ? 'text-red-600' : 'text-gray-700'}`}>
                            {item.DIAS_PARA_NECESS}d
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={item.status} />
                        {item.DATA_CHECK_EMBARQUE && !item.isExcluded && (
                          <div className="text-[10px] text-gray-400 mt-1">
                            {format(new Date(item.DATA_CHECK_EMBARQUE), 'dd/MM HH:mm')}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {isExcludedView ? (
                            <button
                              onClick={() => onRestore(item.id)}
                              className="inline-flex items-center gap-1 bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-medium px-3 py-1.5 rounded border border-blue-200 transition-colors shadow-sm"
                              title="Restaurar item"
                            >
                              <RefreshCw size={14} />
                              Restaurar
                            </button>
                          ) : (
                            <>
                              {/* Logic for Mark/Unmark Shipped */}
                              {item.status === ImportStatus.EMBARCADO ? (
                                <button 
                                  onClick={() => onUnmarkShipped(item.id)}
                                  className="inline-flex items-center gap-1 bg-gray-50 hover:bg-gray-100 text-gray-600 text-xs font-medium px-3 py-1.5 rounded border border-gray-200 transition-colors shadow-sm"
                                  title="Remover do embarcado"
                                >
                                  <Undo2 size={14} />
                                  Desfazer
                                </button>
                              ) : (
                                item.status !== ImportStatus.NACIONAL && (
                                  <button 
                                    onClick={() => onMarkShipped(item.id)}
                                    className="inline-flex items-center gap-1 bg-green-50 hover:bg-green-100 text-green-700 text-xs font-medium px-3 py-1.5 rounded border border-green-200 transition-colors shadow-sm"
                                    title="Marcar como Embarcado"
                                  >
                                    <Check size={14} />
                                    Embarcar
                                  </button>
                                )
                              )}

                              {/* Trash Button */}
                              <button 
                                onClick={() => onExclude(item.id)}
                                className="inline-flex items-center justify-center bg-red-50 hover:bg-red-100 text-red-600 p-1.5 rounded border border-red-200 transition-colors shadow-sm"
                                title="Excluir item desta seção"
                              >
                                <Trash2 size={14} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default DataTable;