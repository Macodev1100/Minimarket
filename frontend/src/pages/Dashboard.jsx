import { useState, useEffect } from 'react';
import api from '../services/api';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

const Dashboard = () => {
  const [kpis, setKpis] = useState(null);
  const [topProducts, setTopProducts] = useState([]);
  const [salesChart, setSalesChart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState(7);

  useEffect(() => {
    fetchDashboardData();
  }, [period]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [kpisRes, topRes, chartRes] = await Promise.all([
        api.get(`/dashboard/kpis?days=${period}`),
        api.get(`/dashboard/top-products?days=${period}&limit=5`),
        api.get(`/dashboard/sales-chart?days=${period}`),
      ]);

      setKpis(kpisRes.data);
      setTopProducts(topRes.data);
      setSalesChart(chartRes.data);
    } catch (error) {
      console.error('Error al cargar dashboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const COLORS = ['#0ea5e9', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">

      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 mb-2">
        <h1 className="text-2xl font-bold text-gray-800 tracking-tight">Dashboard</h1>
        <select
          value={period}
          onChange={(e) => setPeriod(Number(e.target.value))}
          className="px-3 py-2 rounded border border-gray-200 bg-white text-gray-700 text-sm focus:ring-2 focus:ring-gray-200 focus:outline-none"
        >
          <option value={7}>Últimos 7 días</option>
          <option value={15}>Últimos 15 días</option>
          <option value={30}>Últimos 30 días</option>
        </select>
      </div>

      {/* KPIs minimalistas */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl bg-white border border-gray-100 p-5 flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Ventas Hoy</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">${kpis?.todayRevenue?.toFixed(2) || '0.00'}</p>
              <p className="text-xs text-gray-400 mt-1">{kpis?.todaySales || 0} transacciones</p>
            </div>
            <div className="text-3xl opacity-10">💰</div>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-gray-100 p-5 flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Total Período</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">${kpis?.totalRevenue?.toFixed(2) || '0.00'}</p>
              <p className="text-xs text-gray-400 mt-1">{kpis?.totalSales || 0} ventas</p>
            </div>
            <div className="text-3xl opacity-10">📊</div>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-gray-100 p-5 flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Productos</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{kpis?.totalProducts || 0}</p>
              <p className="text-xs text-gray-400 mt-1">activos</p>
            </div>
            <div className="text-3xl opacity-10">📦</div>
          </div>
        </div>
        <div className="rounded-xl bg-white border border-gray-100 p-5 flex flex-col gap-2 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-gray-400">Stock Bajo</p>
              <p className="text-2xl font-bold text-gray-800 mt-1">{kpis?.lowStockCount || 0}</p>
              <p className="text-xs text-gray-400 mt-1">productos</p>
            </div>
            <div className="text-3xl opacity-10">⚠️</div>
          </div>
        </div>
      </div>


      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Gráfico de Ventas */}
        <div className="rounded-xl bg-white border border-gray-100 p-5 shadow-sm mb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Ventas por Día</h2>
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={salesChart}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="#0ea5e9" name="Ingresos ($)" />
              <Line type="monotone" dataKey="sales" stroke="#10b981" name="Nº Ventas" />
            </LineChart>
          </ResponsiveContainer>
        </div>
        {/* Productos Más Vendidos */}
        <div className="rounded-xl bg-white border border-gray-100 p-5 shadow-sm mb-4">
          <h2 className="text-lg font-semibold text-gray-700 mb-3">Top 5 Productos Más Vendidos</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={topProducts}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="product.name" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="quantitySold" fill="#0ea5e9" name="Cantidad Vendida" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Lista de Productos Más Vendidos */}
      <div className="rounded-xl bg-white border border-gray-100 p-5 shadow-sm mt-4">
        <h2 className="text-lg font-semibold text-gray-700 mb-3">Detalles de Productos Más Vendidos</h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="text-left py-2 px-3">#</th>
                <th className="text-left py-2 px-3">Producto</th>
                <th className="text-left py-2 px-3">Categoría</th>
                <th className="text-right py-2 px-3">Unidades Vendidas</th>
                <th className="text-right py-2 px-3">Ingresos</th>
              </tr>
            </thead>
            <tbody>
              {topProducts.map((item, index) => (
                <tr key={item.product.id} className="border-b hover:bg-gray-50">
                  <td className="py-2 px-3">{index + 1}</td>
                  <td className="py-2 px-3 font-medium">{item.product.name}</td>
                  <td className="py-2 px-3">
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                      {item.product.category.name}
                    </span>
                  </td>
                  <td className="py-2 px-3 text-right">{item.quantitySold}</td>
                  <td className="py-2 px-3 text-right font-semibold text-green-600">
                    ${parseFloat(item.revenue).toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
