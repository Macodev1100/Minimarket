import { useState, useEffect } from 'react';
import api from '../services/api';

const POS = () => {
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('CASH');
  const [cashReceived, setCashReceived] = useState('');
  const [customerName, setCustomerName] = useState('');

  useEffect(() => {
    fetchProducts();
  }, [searchTerm]);

  const fetchProducts = async () => {
    try {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      const response = await api.get(`/products?${params}`);
      setProducts(response.data.filter((p) => p.stock > 0));
    } catch (error) {
      console.error('Error al cargar productos:', error);
    }
  };

  const addToCart = (product) => {
    const existingItem = cart.find((item) => item.id === product.id);
    
    if (existingItem) {
      if (existingItem.quantity < product.stock) {
        setCart(
          cart.map((item) =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + 1 }
              : item
          )
        );
      } else {
        alert('Stock insuficiente');
      }
    } else {
      setCart([...cart, { ...product, quantity: 1 }]);
    }
  };

  const removeFromCart = (productId) => {
    setCart(cart.filter((item) => item.id !== productId));
  };

  const updateQuantity = (productId, newQuantity) => {
    const product = products.find((p) => p.id === productId);
    
    if (newQuantity <= 0) {
      removeFromCart(productId);
      return;
    }
    
    if (newQuantity > product.stock) {
      alert('Stock insuficiente');
      return;
    }

    setCart(
      cart.map((item) =>
        item.id === productId ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const calculateTotal = () => {
    return cart.reduce((sum, item) => sum + parseFloat(item.salePrice) * item.quantity, 0);
  };

  const calculateChange = () => {
    if (paymentMethod !== 'CASH' || !cashReceived) return 0;
    return parseFloat(cashReceived) - calculateTotal();
  };

  const handleSale = async () => {
    if (cart.length === 0) {
      alert('El carrito está vacío');
      return;
    }

    if (paymentMethod === 'CASH') {
      if (!cashReceived || parseFloat(cashReceived) < calculateTotal()) {
        alert('Efectivo recibido insuficiente');
        return;
      }
    }

    try {
      setLoading(true);
      
      const saleData = {
        items: cart.map((item) => ({
          productId: item.id,
          quantity: item.quantity,
        })),
        paymentMethod,
        cashReceived: paymentMethod === 'CASH' ? parseFloat(cashReceived) : null,
        customerName: customerName || null,
      };

      await api.post('/sales', saleData);
      
      alert('Venta registrada exitosamente');
      
      // Limpiar carrito y formulario
      setCart([]);
      setCashReceived('');
      setCustomerName('');
      setPaymentMethod('CASH');
      
      // Refrescar productos
      fetchProducts();
    } catch (error) {
      console.error('Error al registrar venta:', error);
      alert(error.response?.data?.error || 'Error al registrar venta');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Panel de Productos */}
      <div className="lg:col-span-2 space-y-4">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-2xl bg-gray-100 rounded-lg p-2">🛒</span>
            <h2 className="text-xl font-bold text-gray-800 tracking-tight">Punto de Venta</h2>
          </div>
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none mb-4"
            placeholder="Buscar producto por nombre, código..."
            autoFocus
          />

          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-[600px] overflow-y-auto">
            {products.map((product) => (
              <button
                key={product.id}
                onClick={() => addToCart(product)}
                className="p-4 border border-gray-200 rounded-lg hover:border-gray-400 hover:bg-gray-50 transition-all text-left"
              >
                <p className="font-bold text-base">{product.name}</p>
                <p className="text-xs text-gray-600 font-mono">{product.code}</p>
                <p className="text-lg font-bold text-gray-800 mt-2">
                  ${parseFloat(product.salePrice).toFixed(2)}
                </p>
                <p className="text-xs text-gray-500">Stock: {product.stock} {product.unit}</p>
              </button>
            ))}
          </div>

          {products.length === 0 && (
            <p className="text-center text-gray-400 py-8">
              No se encontraron productos con stock disponible
            </p>
          )}
        </div>
      </div>

      {/* Panel de Carrito */}
      <div className="space-y-4">
        <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-6 sticky top-4">
          <div className="flex items-center gap-2 mb-4">
            <span className="text-xl bg-gray-100 rounded-lg p-2">🧾</span>
            <h3 className="text-lg font-bold text-gray-800 tracking-tight">Carrito</h3>
          </div>

          {/* Items del Carrito */}
          <div className="space-y-2 mb-4 max-h-[300px] overflow-y-auto">
            {cart.map((item) => (
              <div key={item.id} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div className="flex-1">
                  <p className="font-medium text-sm">{item.name}</p>
                  <p className="text-xs text-gray-600">
                    ${parseFloat(item.salePrice).toFixed(2)} x{' '}
                    <input
                      type="number"
                      value={item.quantity}
                      onChange={(e) => updateQuantity(item.id, parseInt(e.target.value))}
                      className="w-14 px-2 py-1 border border-gray-200 rounded text-center text-xs"
                      min="1"
                      max={item.stock}
                    />
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-800 text-sm">
                    ${(parseFloat(item.salePrice) * item.quantity).toFixed(2)}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.id)}
                    className="text-red-600 hover:text-red-800 text-xs mt-1"
                  >
                    Eliminar
                  </button>
                </div>
              </div>
            ))}
          </div>

          {cart.length === 0 && (
            <p className="text-center text-gray-400 py-4 text-sm">El carrito está vacío</p>
          )}

          {/* Información de Pago */}
          {cart.length > 0 && (
            <>
              <div className="border-t pt-4 space-y-3">
                <div>
                  <label className="block text-gray-600 font-medium mb-1 text-xs">Cliente (opcional)</label>
                  <input
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-xs focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    placeholder="Nombre del cliente"
                  />
                </div>

                <div>
                  <label className="block text-gray-600 font-medium mb-1 text-xs">Método de Pago</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-xs focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  >
                    <option value="CASH">Efectivo</option>
                    <option value="CARD">Tarjeta</option>
                    <option value="TRANSFER">Transferencia</option>
                  </select>
                </div>

                {paymentMethod === 'CASH' && (
                  <div>
                    <label className="block text-gray-600 font-medium mb-1 text-xs">Efectivo Recibido</label>
                    <input
                      type="number"
                      step="0.01"
                      value={cashReceived}
                      onChange={(e) => setCashReceived(e.target.value)}
                      className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-xs focus:ring-2 focus:ring-gray-200 focus:outline-none"
                      placeholder="0.00"
                    />
                  </div>
                )}

                {/* Total */}
                <div className="bg-gray-50 p-4 rounded-lg space-y-2 border border-gray-100">
                  <div className="flex justify-between">
                    <span className="font-medium">Subtotal:</span>
                    <span className="font-bold">${calculateTotal().toFixed(2)}</span>
                  </div>

                  {paymentMethod === 'CASH' && cashReceived && (
                    <>
                      <div className="flex justify-between text-xs">
                        <span>Efectivo:</span>
                        <span>${parseFloat(cashReceived).toFixed(2)}</span>
                      </div>
                      <div className="flex justify-between text-base font-bold text-green-600 border-t pt-2">
                        <span>Cambio:</span>
                        <span>${calculateChange().toFixed(2)}</span>
                      </div>
                    </>
                  )}
                </div>

                {/* Botones */}
                <div className="space-y-2 pt-2">
                  <button
                    onClick={handleSale}
                    disabled={loading}
                    className="w-full px-4 py-2 rounded bg-gray-800 text-white text-base font-semibold hover:bg-black transition disabled:opacity-50"
                  >
                    {loading ? 'Procesando...' : 'Completar Venta'}
                  </button>
                  <button
                    onClick={() => {
                      setCart([]);
                      setCashReceived('');
                      setCustomerName('');
                    }}
                    className="w-full px-4 py-2 rounded bg-gray-100 text-gray-700 text-base font-semibold hover:bg-gray-200 transition"
                  >
                    Limpiar Carrito
                  </button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default POS;
