  import React, { useState, useEffect } from 'react';
  import Modal from '../components/Modal';

  const initialForm = { name: '', email: '', role: '', password: '' };

  const Users = () => {
    const [users, setUsers] = useState([]);
    const [form, setForm] = useState(initialForm);
    const [modalOpen, setModalOpen] = useState(false);
    const [editing, setEditing] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Simulación de fetch de usuarios (reemplazar con API real)
    useEffect(() => {
      // Aquí deberías llamar a tu API para obtener los usuarios
      setUsers([]); // Dejar vacío o simular datos
    }, []);

    const handleChange = (e) => {
      setForm({ ...form, [e.target.name]: e.target.value });
    };

    const handleSubmit = (e) => {
      e.preventDefault();
      setLoading(true);
      // Aquí deberías llamar a tu API para crear/editar usuario
      setTimeout(() => {
        setLoading(false);
        setModalOpen(false);
        setEditing(null);
        setForm(initialForm);
      }, 500);
    };

    const handleEdit = (user) => {
      setEditing(user);
      setForm({
        name: user.name,
        email: user.email,
        role: user.role,
        password: '',
      });
      setModalOpen(true);
    };

    const handleDelete = (id) => {
      if (window.confirm('¿Está seguro de eliminar este usuario?')) {
        // Aquí deberías llamar a tu API para eliminar usuario
        setUsers(users.filter((u) => u.id !== id));
      }
    };


    return (
      <div className="space-y-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="text-2xl bg-gray-100 rounded-lg p-2">👤</span>
          <h1 className="text-xl font-bold text-gray-800 tracking-tight">Usuarios</h1>
        </div>

        {/* Modal para editar */}
        <Modal open={modalOpen} onClose={() => { setModalOpen(false); setEditing(null); setForm(initialForm); }}>
          <h2 className="text-base font-semibold mb-4 text-gray-700">{editing ? 'Editar Usuario' : 'Agregar Usuario'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-gray-600 font-medium mb-1">Nombre *</label>
              <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="name" value={form.name} onChange={handleChange} placeholder="Nombre completo" required />
            </div>
            <div>
              <label className="block text-gray-600 font-medium mb-1">Email *</label>
              <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="email" value={form.email} onChange={handleChange} placeholder="Email" type="email" required />
            </div>
            <div>
              <label className="block text-gray-600 font-medium mb-1">Rol *</label>
              <select className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="role" value={form.role} onChange={handleChange} required>
                <option value="">Selecciona un rol</option>
                <option value="admin">Administrador</option>
                <option value="cajero">Cajero</option>
              </select>
            </div>
            <div>
              <label className="block text-gray-600 font-medium mb-1">Contraseña {editing ? '(dejar en blanco para no cambiar)' : '*'}</label>
              <input className="w-full px-3 py-2 rounded border border-gray-200 bg-gray-50 text-base focus:ring-2 focus:ring-gray-200 focus:outline-none" name="password" value={form.password} onChange={handleChange} placeholder="Contraseña" type="password" autoComplete="new-password" {...(editing ? {} : { required: true })} />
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
              Nuevo Usuario
            </button>
          </div>
          <div className="overflow-x-auto rounded-lg">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="border-b text-gray-500">
                  <th className="p-3 text-left font-semibold">Nombre</th>
                  <th className="p-3 text-left font-semibold">Email</th>
                  <th className="p-3 text-left font-semibold">Rol</th>
                  <th className="p-3 font-semibold text-center">Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50">
                    <td className="p-3">{user.name}</td>
                    <td className="p-3">{user.email}</td>
                    <td className="p-3">{user.role === 'admin' ? 'Administrador' : 'Cajero'}</td>
                    <td className="p-3 flex gap-2 justify-center">
                      <button className="px-3 py-1 rounded bg-gray-100 text-gray-700 text-xs font-semibold hover:bg-gray-200 transition" onClick={() => handleEdit(user)} disabled={loading} title="Editar">Editar</button>
                      <button className="px-3 py-1 rounded bg-red-100 text-red-700 text-xs font-semibold hover:bg-red-200 transition" onClick={() => handleDelete(user.id)} disabled={loading} title="Eliminar">Eliminar</button>
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} className="p-3 text-center text-gray-400">No hay usuarios registrados.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  export default Users;
