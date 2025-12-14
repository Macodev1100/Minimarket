
import { useEffect, useState } from 'react';
import { getCategories, createCategory, updateCategory, deleteCategory } from '../services/api';
import Modal from '../components/Modal';

const initialForm = { name: '' };

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchCategories = async () => {
    setLoading(true);
    try {
      const { data } = await getCategories();
      setCategories(data);
    } catch (err) {
      setError('Error al cargar categorías');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Validaciones
  const validate = () => {
    if (!form.name.trim()) return 'El nombre es obligatorio';
    return '';
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (v) {
      setError(v);
      return;
    }
    setLoading(true);
    try {
      if (editing) {
        await updateCategory(editing.id, form);
      } else {
        await createCategory(form);
      }
      setForm(initialForm);
      setEditing(null);
      setModalOpen(false);
      fetchCategories();
    } catch (err) {
      setError('Error al guardar categoría');
    }
    setLoading(false);
  };

  const handleEdit = (cat) => {
    setForm({ name: cat.name });
    setEditing(cat);
    setError('');
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar categoría?')) return;
    setLoading(true);
    try {
      await deleteCategory(id);
      fetchCategories();
    } catch (err) {
      setError('Error al eliminar categoría');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl bg-gray-100 rounded-lg p-2">🏷️</span>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Categorías</h1>
      </div>

      {/* Modal para editar */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); setForm(initialForm); }}>
        <h2 className="text-base font-semibold mb-4 text-gray-700">{editing ? 'Editar Categoría' : 'Agregar Categoría'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-600 font-medium mb-1">Nombre *</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="name" value={form.name} onChange={handleChange} placeholder="Nombre de la categoría" required />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Descripción</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="description" value={form.description} onChange={handleChange} placeholder="Descripción" />
          </div>
          {error && <div className="text-red-500 font-medium text-sm">{error}</div>}
          <div className="flex gap-2 mt-2 justify-end">
            <button className="px-4 py-2 rounded bg-gray-800 text-white text-sm font-semibold hover:bg-black transition" type="submit" disabled={loading}>
              {editing ? 'Actualizar' : 'Agregar'}
            </button>
            <button className="px-4 py-2 rounded bg-gray-100 text-gray-700 text-sm font-semibold hover:bg-gray-200 transition" type="button" onClick={() => { setModalOpen(false); setEditing(null); setForm(initialForm); }}>
              Cancelar
            </button>
          </div>
        </form>
      </Modal>

      <div className="rounded-xl bg-white border border-gray-100 shadow-sm p-0">
        <div className="flex justify-end mb-2 p-4 pb-0">
          <button className="px-4 py-2 rounded bg-gray-800 text-white text-sm font-semibold hover:bg-black transition" onClick={() => { setModalOpen(true); setEditing(null); setForm(initialForm); setError(''); }}>
            Nueva Categoría
          </button>
        </div>
        <div className="overflow-x-auto rounded-lg">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="p-3 text-left font-semibold">Nombre</th>
                <th className="p-3 text-left font-semibold">Descripción</th>
                <th className="p-3 font-semibold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((cat) => (
                <tr key={cat.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{cat.name}</td>
                  <td className="p-3">{cat.description}</td>
                  <td className="p-3 flex gap-2 justify-center">
                    <button className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition" onClick={() => handleEdit(cat)} disabled={loading} title="Editar">Editar</button>
                    <button className="px-3 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition" onClick={() => handleDelete(cat.id)} disabled={loading} title="Eliminar">Eliminar</button>
                  </td>
                </tr>
              ))}
              {categories.length === 0 && (
                <tr>
                  <td colSpan={3} className="p-3 text-center text-gray-400">No hay categorías registradas.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Categories;
