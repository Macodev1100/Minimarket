import { useState, useEffect } from 'react';
import api from '../services/api';

const Sales = () => {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedSale, setSelectedSale] = useState(null);

  useEffect(() => {
    fetchSales();
  }, []);

  const fetchSales = async () => {
    try {
      const response = await api.get('/sales?limit=100');
      setSales(response.data);
    } catch (error) {
      console.error('Error al cargar ventas:', error);
    } finally {
      setLoading(false);
    }
  };

  const viewDetails = async (saleId) => {
    try {
      const response = await api.get(`/sales/${saleId}`);
      setSelectedSale(response.data);
    } catch (error) {
      console.error('Error al cargar detalle:', error);
    }
  };

  const getPaymentMethodLabel = (method) => {
    const labels = {
      CASH: 'Efectivo',
      CARD: 'Tarjeta',
      TRANSFER: 'Transferencia',
      MIXED: 'Mixto',
    };
    return labels[method] || method;
  };

  const getStatusBadge = (status) => {
    const badges = {
      COMPLETED: 'bg-green-100 text-green-800',
      CANCELLED: 'bg-red-100 text-red-800',
      PENDING: 'bg-yellow-100 text-yellow-800',
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl bg-gray-100 rounded-lg p-2">📊</span>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Historial de Ventas</h1>
      </div>

      <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-0">
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-300"></div>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-lg">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="p-3 text-left font-semibold">Nº Venta</th>
                  <th className="p-3 text-left font-semibold">Fecha</th>
                  <th className="p-3 text-left font-semibold">Cliente</th>
                  <th className="p-3 text-left font-semibold">Método Pago</th>
                  <th className="p-3 text-right font-semibold">Total</th>
                  <th className="p-3 text-center font-semibold">Estado</th>
                  <th className="p-3 text-center font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {sales.map((sale) => (
                  <tr key={sale.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-mono">{sale.saleNumber}</td>
                    <td className="p-3">{new Date(sale.createdAt).toLocaleString()}</td>
                    <td className="p-3">{sale.customerName || 'Cliente General'}</td>
                    <td className="p-3">{getPaymentMethodLabel(sale.paymentMethod)}</td>
                    <td className="p-3 text-right font-bold text-green-600">${parseFloat(sale.total).toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-2 py-1 rounded text-xs ${getStatusBadge(sale.status)}`}>
                        {sale.status === 'COMPLETED' && 'Completada'}
                        {sale.status === 'CANCELLED' && 'Anulada'}
                        {sale.status === 'PENDING' && 'Pendiente'}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        onClick={() => viewDetails(sale.id)}
                        className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition"
                      >
                        Ver Detalle
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal de Detalle */}
      {selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 shadow-sm">
            <h2 className="text-xl font-semibold mb-4 text-gray-700">Detalle de Venta</h2>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div>
                <p className="text-xs text-gray-600">Número de Venta</p>
                <p className="font-bold">{selectedSale.saleNumber}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Fecha</p>
                <p className="font-bold">{new Date(selectedSale.createdAt).toLocaleString()}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Cliente</p>
                <p className="font-bold">{selectedSale.customerName || 'Cliente General'}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Vendedor</p>
                <p className="font-bold">{selectedSale.user.fullName}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Método de Pago</p>
                <p className="font-bold">{getPaymentMethodLabel(selectedSale.paymentMethod)}</p>
              </div>
              <div>
                <p className="text-xs text-gray-600">Estado</p>
                <span className={`inline-block px-2 py-1 rounded text-xs ${getStatusBadge(selectedSale.status)}`}>
                  {selectedSale.status}
                </span>
              </div>
            </div>

            <h3 className="font-bold mb-2">Productos</h3>
            <table className="min-w-full text-xs mb-4">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Producto</th>
                  <th className="text-center py-2">Cantidad</th>
                  <th className="text-right py-2">Precio</th>
                  <th className="text-right py-2">Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {selectedSale.items.map((item) => (
                  <tr key={item.id} className="border-b">
                    <td className="py-2">{item.product.name}</td>
                    <td className="text-center py-2">{item.quantity}</td>
                    <td className="text-right py-2">${parseFloat(item.unitPrice).toFixed(2)}</td>
                    <td className="text-right py-2 font-semibold">${parseFloat(item.subtotal).toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="bg-gray-50 p-4 rounded-lg border border-gray-100">
              <div className="flex justify-between mb-2">
                <span>Subtotal:</span>
                <span className="font-bold">${parseFloat(selectedSale.subtotal).toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-bold text-green-600 border-t pt-2">
                <span>TOTAL:</span>
                <span>${parseFloat(selectedSale.total).toFixed(2)}</span>
              </div>
              {selectedSale.paymentMethod === 'CASH' && (
                <>
                  <div className="flex justify-between mt-2 text-xs">
                    <span>Efectivo recibido:</span>
                    <span>${parseFloat(selectedSale.cashReceived).toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span>Cambio:</span>
                    <span>${parseFloat(selectedSale.changeGiven).toFixed(2)}</span>
                  </div>
                </>
              )}
            </div>

            <button
              onClick={() => setSelectedSale(null)}
              className="mt-6 w-full px-4 py-2 rounded bg-gray-100 text-gray-700 text-sm font-semibold hover:bg-gray-200 transition"
            >
              Cerrar
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Sales;
