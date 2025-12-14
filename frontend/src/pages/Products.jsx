import { useState, useEffect } from 'react';
import api from '../services/api';

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');

  const [formData, setFormData] = useState({
    code: '',
    name: '',
    description: '',
    purchasePrice: '',
    salePrice: '',
    stock: '',
    minStock: '',
    unit: 'unidad',
    categoryId: '',
    providerId: '',
  });

  useEffect(() => {
    fetchData();
  }, [searchTerm, filterCategory]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (filterCategory) params.append('category', filterCategory);

      const [productsRes, categoriesRes, providersRes] = await Promise.all([
        api.get(`/products?${params}`),
        api.get('/categories'),
        api.get('/providers'),
      ]);

      setProducts(productsRes.data);
      setCategories(categoriesRes.data);
      setProviders(providersRes.data);
    } catch (error) {
      console.error('Error al cargar productos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingProduct) {
        await api.put(`/products/${editingProduct.id}`, formData);
      } else {
        await api.post('/products', formData);
      }
      fetchData();
      handleCloseModal();
    } catch (error) {
      console.error('Error al guardar producto:', error);
      alert(error.response?.data?.error || 'Error al guardar producto');
    }
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      code: product.code,
      name: product.name,
      description: product.description || '',
      purchasePrice: product.purchasePrice,
      salePrice: product.salePrice,
      stock: product.stock,
      minStock: product.minStock,
      unit: product.unit,
      categoryId: product.categoryId,
      providerId: product.providerId || '',
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Está seguro de eliminar este producto?')) {
      try {
        await api.delete(`/products/${id}`);
        fetchData();
      } catch (error) {
        console.error('Error al eliminar producto:', error);
        alert('Error al eliminar producto');
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProduct(null);
    setFormData({
      code: '',
      name: '',
      description: '',
      purchasePrice: '',
      salePrice: '',
      stock: '',
      minStock: '',
      unit: 'unidad',
      categoryId: '',
      providerId: '',
    });
  };

  const getStockColor = (product) => {
    if (product.stock === 0) return 'bg-red-100 text-red-800';
    if (product.stock <= product.minStock) return 'bg-yellow-100 text-yellow-800';
    return 'bg-green-100 text-green-800';
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl bg-gray-100 rounded-lg p-2">📦</span>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Productos</h1>
        <button onClick={() => setShowModal(true)} className="ml-auto px-4 py-2 rounded bg-gray-800 text-white text-sm font-semibold hover:bg-black transition">
          + Nuevo Producto
        </button>
      </div>

      {/* Filtros */}
      <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-gray-600 font-medium mb-1">Buscar</label>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
              placeholder="Buscar por nombre, código..."
            />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Categoría</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
            >
              <option value="">Todas las categorías</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tabla de Productos */}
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
                  <th className="p-3 text-left font-semibold">Código</th>
                  <th className="p-3 text-left font-semibold">Nombre</th>
                  <th className="p-3 text-left font-semibold">Categoría</th>
                  <th className="p-3 text-right font-semibold">Precio Compra</th>
                  <th className="p-3 text-right font-semibold">Precio Venta</th>
                  <th className="p-3 text-center font-semibold">Stock</th>
                  <th className="p-3 text-center font-semibold">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50">
                    <td className="p-3 font-mono">{product.code}</td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{product.name}</p>
                        {product.description && (
                          <p className="text-xs text-gray-500">{product.description}</p>
                        )}
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {product.category.name}
                      </span>
                    </td>
                    <td className="p-3 text-right">${parseFloat(product.purchasePrice).toFixed(2)}</td>
                    <td className="p-3 text-right font-semibold">${parseFloat(product.salePrice).toFixed(2)}</td>
                    <td className="p-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStockColor(product)}`}>
                        {product.stock} {product.unit}
                      </span>
                    </td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button
                        onClick={() => handleEdit(product)}
                        className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDelete(product.id)}
                        className="px-3 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                ))}
                {products.length === 0 && (
                  <tr>
                    <td colSpan={7} className="p-3 text-center text-gray-400">No se encontraron productos</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-gray-100 shadow-sm">
            <h2 className="text-xl font-semibold mb-6 text-gray-700">
              {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Código *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    required
                    disabled={!!editingProduct}
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Nombre *</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-gray-600 font-medium mb-1">Descripción</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  rows="2"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Precio Compra *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.purchasePrice}
                    onChange={(e) => setFormData({ ...formData, purchasePrice: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    required
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Precio Venta *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Stock Mínimo</label>
                  <input
                    type="number"
                    value={formData.minStock}
                    onChange={(e) => setFormData({ ...formData, minStock: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Unidad</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  >
                    <option value="unidad">Unidad</option>
                    <option value="kg">Kilogramo</option>
                    <option value="litro">Litro</option>
                    <option value="caja">Caja</option>
                    <option value="pack">Pack</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Categoría *</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                    required
                  >
                    <option value="">Seleccione...</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 font-medium mb-1">Proveedor</label>
                  <select
                    value={formData.providerId}
                    onChange={(e) => setFormData({ ...formData, providerId: e.target.value })}
                    className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none"
                  >
                    <option value="">Seleccione...</option>
                    {providers.map((prov) => (
                      <option key={prov.id} value={prov.id}>
                        {prov.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-4">
                <button type="button" onClick={handleCloseModal} className="px-4 py-2 rounded bg-gray-100 text-gray-700 text-sm font-semibold hover:bg-gray-200 transition">
                  Cancelar
                </button>
                <button type="submit" className="px-4 py-2 rounded bg-gray-800 text-white text-sm font-semibold hover:bg-black transition">
                  {editingProduct ? 'Actualizar' : 'Crear'} Producto
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Products;
