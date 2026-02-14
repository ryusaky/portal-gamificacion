import React, { useState, useEffect } from 'react';
import { getAllUsers, adminCreateUser, adminUpdateUser, adminDeleteUser, getUserData } from '../utils/api';

const AdminDashboard = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentUser, setCurrentUser] = useState(getUserData());

    // Formulario para nuevo usuario
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [newUser, setNewUser] = useState({
        username: '',
        nombres: '',
        apellidos: '',
        dni: '',
        email: '',
        password: '',
        role: 'user'
    });

    const isAuditor = currentUser?.role === 'auditor';
    const isAdmin = currentUser?.role === 'admin';

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await getAllUsers();
            if (data.success) {
                setUsers(data.users);
            }
        } catch (err) {
            setError('Error al cargar usuarios: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        try {
            const data = await adminCreateUser(newUser);
            if (data.success) {
                setSuccess('Usuario creado exitosamente');
                setShowCreateForm(false);
                setNewUser({ username: '', nombres: '', apellidos: '', dni: '', email: '', password: '', role: 'user' });
                fetchUsers();
            }
        } catch (err) {
            setError('Error al crear usuario: ' + err.message);
        }
    };

    const handleUpdateRole = async (userId, newRole, isVerified) => {
        try {
            const data = await adminUpdateUser(userId, { role: newRole, is_verified: isVerified });
            if (data.success) {
                setSuccess('Usuario actualizado');
                fetchUsers();
            }
        } catch (err) {
            setError('Error al actualizar: ' + err.message);
        }
    };

    const handleDelete = async (userId) => {
        if (!window.confirm('¿Estás seguro de eliminar este usuario?')) return;
        try {
            const data = await adminDeleteUser(userId);
            if (data.success) {
                setSuccess('Usuario eliminado');
                fetchUsers();
            }
        } catch (err) {
            setError('Error al eliminar: ' + err.message);
        }
    };

    if (loading) return <div className="admin-container">Cargando...</div>;

    return (
        <div className="admin-container">
            <h1>Panel de Administración</h1>

            {error && <div className="error-banner">{error}</div>}
            {success && <div className="success-banner">{success}</div>}

            <div className="admin-actions">
                {isAdmin && (
                    <button onClick={() => setShowCreateForm(!showCreateForm)} className="btn-primary">
                        {showCreateForm ? 'Cancelar' : 'Crear Nuevo Usuario'}
                    </button>
                )}
            </div>

            {showCreateForm && (
                <form onSubmit={handleCreateUser} className="admin-form">
                    <h3>Registro Administrativo</h3>
                    <div className="form-grid">
                        <input type="text" placeholder="Usuario" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required />
                        <input type="text" placeholder="Nombres" value={newUser.nombres} onChange={e => setNewUser({ ...newUser, nombres: e.target.value })} required />
                        <input type="text" placeholder="Apellidos" value={newUser.apellidos} onChange={e => setNewUser({ ...newUser, apellidos: e.target.value })} required />
                        <input type="text" placeholder="DNI" value={newUser.dni} onChange={e => setNewUser({ ...newUser, dni: e.target.value })} required />
                        <input type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required />
                        <input type="password" placeholder="Contraseña" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
                        <select value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                            <option value="user">Usuario</option>
                            <option value="auditor">Auditor</option>
                            <option value="admin">Administrador</option>
                        </select>
                    </div>
                    <button type="submit" className="btn-submit">Guardar Usuario</button>
                </form>
            )}

            <table className="admin-table">
                <thead>
                    <tr>
                        <th>Usuario</th>
                        <th>Nombre Completo</th>
                        <th>Email</th>
                        <th>Rol</th>
                        <th>Verificado</th>
                        <th>Acciones</th>
                    </tr>
                </thead>
                <tbody>
                    {users.map(user => (
                        <tr key={user.id}>
                            <td>{user.username}</td>
                            <td>{user.nombres} {user.apellidos}</td>
                            <td>{user.email}</td>
                            <td>
                                {isAdmin ? (
                                    <select
                                        value={user.role}
                                        onChange={(e) => handleUpdateRole(user.id, e.target.value, user.is_verified)}
                                    >
                                        <option value="user">User</option>
                                        <option value="auditor">Auditor</option>
                                        <option value="admin">Admin</option>
                                    </select>
                                ) : (
                                    <span>{user.role}</span>
                                )}
                            </td>
                            <td>
                                <input
                                    type="checkbox"
                                    checked={!!user.is_verified}
                                    disabled={!isAdmin}
                                    onChange={(e) => handleUpdateRole(user.id, user.role, e.target.checked)}
                                />
                            </td>
                            <td>
                                {isAdmin && user.id !== currentUser.id && (
                                    <button onClick={() => handleDelete(user.id)} className="btn-delete">Eliminar</button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>

            <style>{`
                .admin-container { padding: 2rem; max-width: 1200px; margin: 0 auto; color: white; background: #0f172a; min-height: 100vh; font-family: 'Inter', sans-serif; }
                .admin-table { width: 100%; border-collapse: separate; border-spacing: 0; margin-top: 2rem; background: rgba(30, 41, 59, 0.7); border-radius: 12px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.1); backdrop-filter: blur(8px); }
                .admin-table th, .admin-table td { padding: 1.25rem 1rem; text-align: left; border-bottom: 1px solid rgba(255, 255, 255, 0.05); }
                .admin-table th { background: rgba(15, 23, 42, 0.5); color: #94a3b8; font-weight: 600; text-transform: uppercase; font-size: 0.75rem; letter-spacing: 0.05em; }
                .admin-form { background: rgba(30, 41, 59, 0.9); padding: 2rem; border-radius: 12px; margin-top: 1rem; border: 1px solid rgba(59, 130, 246, 0.2); }
                .form-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem; }
                
                /* Estilos para Inputs y Selects */
                .form-grid input, .admin-table select, .form-grid select { 
                    padding: 0.75rem 1rem; 
                    border-radius: 8px; 
                    border: 1px solid rgba(255, 255, 255, 0.1); 
                    background: #1e293b; 
                    color: white; 
                    font-size: 0.9rem;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    appearance: none;
                    width: 100%;
                }

                /* Flecha personalizada para combos */
                .admin-table select, .form-grid select {
                    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' stroke-width='2' d='M19 9l-7 7-7-7'%3E%3C/path%3E%3C/svg%3E");
                    background-repeat: no-repeat;
                    background-position: right 0.75rem center;
                    background-size: 1.25rem;
                    padding-right: 2.5rem;
                    cursor: pointer;
                }

                .form-grid input:focus, .admin-table select:focus, .form-grid select:focus {
                    outline: none;
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.15);
                    background: #1e293b;
                }

                .btn-primary { background: #3b82f6; color: white; border: none; padding: 0.75rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: 600; margin-bottom: 1rem; transition: all 0.2s; }
                .btn-primary:hover { background: #2563eb; transform: translateY(-1px); }
                .btn-delete { background: #ef4444; color: white; border: none; padding: 0.5rem 1rem; border-radius: 6px; cursor: pointer; transition: background 0.2s; }
                .btn-delete:hover { background: #dc2626; }
                .btn-submit { background: #10b981; color: white; border: none; padding: 0.8rem 1.5rem; border-radius: 8px; cursor: pointer; font-weight: bold; width: 100%; transition: background 0.2s; }
                .btn-submit:hover { background: #059669; }
                .error-banner { background: rgba(239, 68, 68, 0.1); color: #f87171; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid rgba(239, 68, 68, 0.2); }
                .success-banner { background: rgba(16, 185, 129, 0.1); color: #34d399; padding: 1rem; border-radius: 8px; margin-bottom: 1rem; border: 1px solid rgba(16, 185, 129, 0.2); }
                /* Estilos para Checkbox Personalizado */
                .admin-table input[type="checkbox"] {
                    position: relative;
                    width: 1.5rem;
                    height: 1.5rem;
                    cursor: pointer;
                    appearance: none;
                    background: #1e293b;
                    border: 2px solid rgba(255, 255, 255, 0.1);
                    border-radius: 6px;
                    transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .admin-table input[type="checkbox"]:checked {
                    background: #10b981;
                    border-color: #10b981;
                }

                .admin-table input[type="checkbox"]:checked::after {
                    content: "";
                    width: 0.5rem;
                    height: 0.8rem;
                    border: solid white;
                    border-width: 0 3px 3px 0;
                    transform: rotate(45deg);
                    margin-bottom: 2px;
                }

                .admin-table input[type="checkbox"]:hover:not(:disabled) {
                    border-color: #3b82f6;
                    box-shadow: 0 0 0 4px rgba(59, 130, 246, 0.1);
                }

                .admin-table input[type="checkbox"]:disabled {
                    opacity: 0.5;
                    cursor: not-allowed;
                    background: #334155;
                }

                h1 { color: white; font-size: 1.875rem; font-weight: 700; margin-bottom: 2rem; letter-spacing: -0.025em; }
                h3 { color: #f1f5f9; margin-bottom: 1rem; font-size: 1.125rem; }
            `}</style>
        </div>
    );
};

export default AdminDashboard;
