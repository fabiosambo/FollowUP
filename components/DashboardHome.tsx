import React, { useMemo } from 'react';
import { DashboardStats, ImportStatus, ImportItem, ViewState } from '../types';
import { PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid } from 'recharts';
import { AlertTriangle, CheckCircle2, Clock, Flame, Package, MapPin, Truck } from 'lucide-react';

interface Props {
  stats: DashboardStats;
  allItems: ImportItem[];
  onNavigate: (view: ViewState) => void;
}

const COLORS = {
  [ImportStatus.ATRASADO]: '#ef4444', // red-500
  [ImportStatus.CRITICO]: '#f59e0b', // amber-500
  [ImportStatus.ALERTA]: '#f97316', // orange-500
  [ImportStatus.PRODUCAO]: '#3b82f6', // blue-500
  [ImportStatus.EMBARCADO]: '#10b981', // emerald-500
};

const DashboardHome: React.FC<Props> = ({ stats, allItems, onNavigate }) => {
  const pieData = [
    { name: 'Atrasado', value: stats.atrasado, color: COLORS.ATRASADO },
    { name: 'Crítico', value: stats.critico, color: COLORS.CRITICO },
    { name: 'Alerta', value: stats.alerta, color: COLORS.ALERTA },
    { name: 'Produção', value: stats.producao, color: COLORS.PRODUCAO },
    { name: 'Embarcado', value: stats.embarcado, color: COLORS.EMBARCADO },
  ].filter(item => item.value > 0);

  // Calculate Top Suppliers by Delay
  const supplierData = useMemo(() => {
    const supplierCounts: Record<string, number> = {};
    allItems.forEach(item => {
      if (!item.isExcluded && item.status === ImportStatus.ATRASADO && item.RAZAO_FORNEC) {
        const name = item.RAZAO_FORNEC.length > 15 
          ? item.RAZAO_FORNEC.substring(0, 15) + '...' 
          : item.RAZAO_FORNEC;
        supplierCounts[name] = (supplierCounts[name] || 0) + 1;
      }
    });

    return Object.entries(supplierCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }, [allItems]);

  return (
    <div className="space-y-8 animate-fade-in p-2">
      
      {/* Header Info */}
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Dashboard de Pedidos</h2>
          <p className="text-gray-500 mt-1">Acompanhe seus pedidos nacionais e importados</p>
        </div>
        <p className="text-xs text-gray-400">Última atualização: {new Date().toLocaleDateString()} {new Date().toLocaleTimeString().slice(0,5)}</p>
      </div>

      {/* KPI Cards Grid - Solid Colors */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <KpiCard 
          title="Atrasados" 
          count={stats.atrasado} 
          icon={Clock} 
          bgClass="bg-red-500 shadow-red-100" 
          onClick={() => onNavigate(ImportStatus.ATRASADO)}
        />
        <KpiCard 
          title="Alerta" 
          count={stats.alerta} 
          icon={AlertTriangle} 
          bgClass="bg-orange-500 shadow-orange-100" 
          onClick={() => onNavigate(ImportStatus.ALERTA)}
        />
        <KpiCard 
          title="Crítico" 
          count={stats.critico} 
          icon={Flame} 
          bgClass="bg-amber-500 shadow-amber-100" 
          onClick={() => onNavigate(ImportStatus.CRITICO)}
        />
        <KpiCard 
          title="Em Produção" 
          count={stats.producao} 
          icon={Package} 
          bgClass="bg-blue-500 shadow-blue-100" 
          onClick={() => onNavigate(ImportStatus.PRODUCAO)}
        />
        <KpiCard 
          title="Embarcados" 
          count={stats.embarcado} 
          icon={Truck} 
          bgClass="bg-emerald-500 shadow-emerald-100" 
          onClick={() => onNavigate(ImportStatus.EMBARCADO)}
        />
        <KpiCard 
          title="Nacionais" 
          count={stats.totalNational} 
          icon={MapPin} 
          bgClass="bg-green-600 shadow-green-100" 
          onClick={() => onNavigate(ImportStatus.NACIONAL)}
        />
      </div>

      {/* Alert Banner for Follow-up */}
      {stats.followUpNeeded > 0 && (
        <div 
          className="bg-orange-50 border border-orange-100 p-4 rounded-xl flex items-center justify-between shadow-sm cursor-pointer hover:bg-orange-100 transition-colors"
          onClick={() => onNavigate(ImportStatus.ALERTA)} // Directs to Alerta generally, could be refined
        >
          <div className="flex items-center gap-4">
            <div className="bg-orange-100 p-2 rounded-lg text-orange-600">
               <AlertTriangle size={24} />
            </div>
            <div>
              <p className="font-bold text-gray-800">Atenção Necessária</p>
              <p className="text-sm text-gray-600">
                <span className="font-bold text-orange-600">{stats.followUpNeeded} itens importados</span> precisam de follow-up urgente (≤ 60 dias).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pie Chart Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Status Geral (Importados)</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={110}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  itemStyle={{ color: '#374151', fontWeight: 600 }}
                />
                <Legend 
                  verticalAlign="bottom" 
                  height={36} 
                  iconType="circle"
                  formatter={(value) => <span className="text-sm text-gray-600 font-medium ml-1">{value}</span>}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Bar Chart Card */}
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <h3 className="text-lg font-bold text-gray-800 mb-6">Fornecedores com Atrasos</h3>
          {supplierData.length > 0 ? (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={supplierData} layout="vertical" margin={{ left: 10, right: 10 }}>
                  <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f3f4f6" />
                  <XAxis type="number" allowDecimals={false} hide />
                  <YAxis 
                    type="category" 
                    dataKey="name" 
                    width={100} 
                    tick={{fontSize: 12, fill: '#6b7280'}} 
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip 
                    cursor={{fill: '#f9fafb'}}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Bar 
                    dataKey="count" 
                    fill="#ef4444" 
                    radius={[0, 6, 6, 0]} 
                    name="Qtd. Atrasada" 
                    barSize={24} 
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[300px] flex flex-col items-center justify-center text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200">
              <CheckCircle2 size={40} className="mb-2 text-gray-300" />
              <span className="text-sm">Nenhum atraso registrado</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// New Solid Color Card Component with onClick
interface KpiCardProps {
  title: string;
  count: number;
  icon: any;
  bgClass: string;
  onClick: () => void;
}

const KpiCard: React.FC<KpiCardProps> = ({ title, count, icon: Icon, bgClass, onClick }) => (
  <div 
    onClick={onClick}
    className={`${bgClass} rounded-xl p-6 text-white relative overflow-hidden shadow-lg transition-transform hover:-translate-y-1 cursor-pointer group`}
  >
    {/* Background Pattern/Blob for texture */}
    <div className="absolute -right-6 -bottom-6 bg-white/10 rounded-full w-32 h-32 blur-2xl group-hover:bg-white/20 transition-all"></div>
    
    <div className="flex justify-between items-start relative z-10">
      <div className="flex flex-col">
        <p className="text-sm font-medium opacity-90 mb-1">{title}</p>
        <h3 className="text-4xl font-bold tracking-tight">{count}</h3>
      </div>
      
      {/* Icon in Glass Container */}
      <div className="bg-white/20 p-3 rounded-xl backdrop-blur-sm border border-white/10 group-hover:scale-110 transition-transform">
        <Icon size={24} className="text-white" strokeWidth={2} />
      </div>
    </div>
  </div>
);

export default DashboardHome;