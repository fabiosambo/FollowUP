import React from 'react';
import { ImportStatus } from '../types';

interface Props {
  status: ImportStatus;
}

export const StatusBadge: React.FC<Props> = ({ status }) => {
  switch (status) {
    case ImportStatus.ATRASADO:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">🔴 Atrasado</span>;
    case ImportStatus.CRITICO:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-50 text-red-900 border border-red-200">🔥 Crítico</span>;
    case ImportStatus.ALERTA:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">🟧 Alerta</span>;
    case ImportStatus.PRODUCAO:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">🔵 Produção</span>;
    case ImportStatus.EMBARCADO:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">📦 Embarcado</span>;
    case ImportStatus.NACIONAL:
      return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-100">🟩 Nacional</span>;
    default:
      return null;
  }
};