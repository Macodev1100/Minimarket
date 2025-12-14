
import { useEffect, useState } from 'react';
import { getProviders, createProvider, updateProvider, deleteProvider } from '../services/api';
import Modal from '../components/Modal';

const initialForm = { name: '', contact: '', phone: '', email: '' };

const Providers = () => {
  const [providers, setProviders] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editing, setEditing] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchProviders = async () => {
    setLoading(true);
    try {
      const { data } = await getProviders();
      setProviders(data);
    } catch (err) {
      setError('Error al cargar proveedores');
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchProviders();
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  // Validaciones
  const validate = () => {
    if (!form.name.trim()) return 'El nombre es obligatorio';
    if (form.email && !/^\S+@\S+\.\S+$/.test(form.email)) return 'Email inválido';
    if (form.phone && !/^[\d\s+\-()]{7,}$/.test(form.phone)) return 'Teléfono inválido';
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
        await updateProvider(editing.id, form);
      } else {
        await createProvider(form);
      }
      setForm(initialForm);
      setEditing(null);
      setModalOpen(false);
      fetchProviders();
    } catch (err) {
      setError('Error al guardar proveedor');
    }
    setLoading(false);
  };

  const handleEdit = (prov) => {
    setForm({ name: prov.name, contact: prov.contact, phone: prov.phone, email: prov.email });
    setEditing(prov);
    setError('');
    setModalOpen(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('¿Eliminar proveedor?')) return;
    setLoading(true);
    try {
      await deleteProvider(id);
      fetchProviders();
    } catch (err) {
      setError('Error al eliminar proveedor');
    }
    setLoading(false);
  };

  return (
    <div className="space-y-8">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl bg-gray-100 rounded-lg p-2">🏢</span>
        <h1 className="text-xl font-bold text-gray-800 tracking-tight">Proveedores</h1>
      </div>

      {/* Modal para editar */}
      <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); setForm(initialForm); }}>
        <h2 className="text-base font-semibold mb-4 text-gray-700">{editing ? 'Editar Proveedor' : 'Agregar Proveedor'}</h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-gray-600 font-medium mb-1">Nombre *</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="name" value={form.name} onChange={handleChange} placeholder="Nombre del proveedor" required />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Contacto</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="contact" value={form.contact} onChange={handleChange} placeholder="Persona de contacto" />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Teléfono</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="phone" value={form.phone} onChange={handleChange} placeholder="Teléfono" />
          </div>
          <div>
            <label className="block text-gray-600 font-medium mb-1">Email</label>
            <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="email" value={form.email} onChange={handleChange} placeholder="Email" type="email" />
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
            Nuevo Proveedor
          </button>
        </div>
        <div className="overflow-x-auto rounded-lg">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b text-gray-500">
                <th className="p-3 text-left font-semibold">Nombre</th>
                <th className="p-3 text-left font-semibold">Contacto</th>
                <th className="p-3 text-left font-semibold">Teléfono</th>
                <th className="p-3 text-left font-semibold">Email</th>
                <th className="p-3 font-semibold text-center">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {providers.map((prov) => (
                <tr key={prov.id} className="border-b hover:bg-gray-50">
                  <td className="p-3">{prov.name}</td>
                  <td className="p-3">{prov.contact}</td>
                  <td className="p-3">{prov.phone}</td>
                  <td className="p-3">{prov.email}</td>
                  <td className="p-3 flex gap-2 justify-center">
                    <button className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition" onClick={() => handleEdit(prov)} disabled={loading} title="Editar">Editar</button>
                    <button className="px-3 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition" onClick={() => handleDelete(prov.id)} disabled={loading} title="Eliminar">Eliminar</button>
                  </td>
                </tr>
              ))}
              {providers.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-3 text-center text-gray-400">No hay proveedores registrados.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Providers;
