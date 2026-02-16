import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserPlus, Users, Trash2, Shield, Search, AlertCircle, CheckCircle, BookOpen, Plus, X, UserCheck } from 'lucide-react';
import {
    getAllUsers, adminUpdateUser, adminDeleteUser,
    getCourseAssignments, adminAssignCourse, adminRemoveAssignment, getUserData,
    adminGetCourses
} from '../utils/api';
import './AdminDashboard.css';

const AdminDashboard = ({ onDataRefresh }) => {
    const [activeTab, setActiveTab] = useState('users'); // 'users' or 'courses'
    const [users, setUsers] = useState([]);
    const [courses, setCourses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [currentUser, setCurrentUser] = useState(getUserData());
    const [searchTerm, setSearchTerm] = useState('');

    // Gestión de Cursos
    const [selectedCourse, setSelectedCourse] = useState(null);
    const [courseAssignments, setCourseAssignments] = useState([]);
    const [assignmentLoading, setAssignmentLoading] = useState(false);
    const [selectedUsersForAssignment, setSelectedUsersForAssignment] = useState([]);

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
        if (activeTab === 'users') {
            fetchUsers();
        } else {
            fetchCourses();
        }
    }, [activeTab]);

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

    const fetchCourses = async () => {
        try {
            setLoading(true);
            const data = await adminGetCourses();
            if (data.success) {
                setCourses(data.courses);
            }
        } catch (err) {
            setError('Error al cargar cursos: ' + err.message);
        } finally {
            setLoading(false);
        }
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');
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
                setTimeout(() => setSuccess(''), 3000);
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

    // Funciones de Asignación
    const handleSelectCourse = async (course) => {
        setSelectedCourse(course);
        setAssignmentLoading(true);
        try {
            const data = await getCourseAssignments(course.dbId);
            if (data.success) {
                setCourseAssignments(data.assignments);
            }
            // Resetear selección de usuarios
            setSelectedUsersForAssignment([]);
        } catch (err) {
            setError('Error al cargar asignaciones: ' + err.message);
        } finally {
            setAssignmentLoading(false);
        }
    };

    const handleAssignCourse = async () => {
        if (selectedUsersForAssignment.length === 0) return;
        setAssignmentLoading(true);
        try {
            const data = await adminAssignCourse(selectedCourse.dbId, selectedUsersForAssignment);
            if (data.success) {
                setSuccess(`${selectedUsersForAssignment.length} usuarios asignados correctamente`);
                handleSelectCourse(selectedCourse); // Recargar asignaciones
                if (onDataRefresh) onDataRefresh(); // Refrescar catálogo global
            }
        } catch (err) {
            setError('Error al asignar: ' + err.message);
        } finally {
            setAssignmentLoading(false);
        }
    };

    const handleRemoveAssignment = async (userId) => {
        if (!window.confirm('¿Remover este curso del plan del usuario?')) return;
        try {
            const data = await adminRemoveAssignment(userId, selectedCourse.dbId);
            if (data.success) {
                setSuccess('Asignación removida');
                handleSelectCourse(selectedCourse); // Recargar
                if (onDataRefresh) onDataRefresh(); // Refrescar catálogo global
            }
        } catch (err) {
            setError('Error al remover: ' + err.message);
        }
    };

    const toggleUserSelection = (userId) => {
        setSelectedUsersForAssignment(prev =>
            prev.includes(userId)
                ? prev.filter(id => id !== userId)
                : [...prev, userId]
        );
    };

    const handleSelectAllFiltered = (filteredList) => {
        const filteredIds = filteredList.map(u => u.id);
        const allSelected = filteredIds.every(id => selectedUsersForAssignment.includes(id));

        if (allSelected) {
            setSelectedUsersForAssignment(prev => prev.filter(id => !filteredIds.includes(id)));
        } else {
            setSelectedUsersForAssignment(prev => [...new Set([...prev, ...filteredIds])]);
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
        `${user.nombres} ${user.apellidos}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Usuarios que NO están asignados al curso seleccionado
    const availableUsersForCourse = users.filter(user =>
        !courseAssignments.some(a => a.id === user.id)
    );

    const currentFilteredAvailable = availableUsersForCourse.filter(u =>
        `${u.nombres} ${u.apellidos} ${u.username} ${u.dni} ${u.email}`.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading && !selectedCourse) return (
        <div className="flex-center" style={{ height: '50vh' }}>
            <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}>
                <Shield size={48} color="var(--accent-blue)" />
            </motion.div>
        </div>
    );

    return (
        <motion.div
            className="admin-container"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
        >
            <div className="admin-header">
                <div className="flex items-center gap-4">
                    <Shield className="text-accent-blue" size={32} />
                    <h1 className="admin-title">Panel Administrativo</h1>
                </div>
                <div className="admin-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'users' ? 'active' : ''}`}
                        onClick={() => { setActiveTab('users'); setSelectedCourse(null); }}
                    >
                        <Users size={18} /> Usuarios
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'courses' ? 'active' : ''}`}
                        onClick={() => setActiveTab('courses')}
                    >
                        <BookOpen size={18} /> Cursos
                    </button>
                </div>
            </div>

            <AnimatePresence>
                {error && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="error-banner">
                        <AlertCircle size={20} /> {error}
                    </motion.div>
                )}
                {success && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="success-banner">
                        <CheckCircle size={20} /> {success}
                    </motion.div>
                )}
            </AnimatePresence>

            <AnimatePresence mode="wait">
                {activeTab === 'users' ? (
                    showCreateForm ? (
                        <motion.form
                            key="create-form"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            onSubmit={handleCreateUser}
                            className="admin-form"
                        >
                            <div className="flex-between mb-4">
                                <h3>Registro de Nuevo Usuario</h3>
                                <button type="button" onClick={() => setShowCreateForm(false)} className="btn-icon">
                                    <X size={20} />
                                </button>
                            </div>
                            <div className="form-grid">
                                <input className="input-field" type="text" placeholder="Usuario" value={newUser.username} onChange={e => setNewUser({ ...newUser, username: e.target.value })} required />
                                <input className="input-field" type="text" placeholder="Nombres" value={newUser.nombres} onChange={e => setNewUser({ ...newUser, nombres: e.target.value })} required />
                                <input className="input-field" type="text" placeholder="Apellidos" value={newUser.apellidos} onChange={e => setNewUser({ ...newUser, apellidos: e.target.value })} required />
                                <input className="input-field" type="text" placeholder="DNI" value={newUser.dni} onChange={e => setNewUser({ ...newUser, dni: e.target.value })} required />
                                <input className="input-field" type="email" placeholder="Email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} required />
                                <input className="input-field" type="password" placeholder="Contraseña" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} required />
                                <select className="input-field" value={newUser.role} onChange={e => setNewUser({ ...newUser, role: e.target.value })}>
                                    <option value="user">Usuario Final</option>
                                    <option value="auditor">Auditor</option>
                                    <option value="admin">Administrador</option>
                                </select>
                            </div>
                            <button type="submit" className="btn btn-primary w-full mt-4">
                                Crear Usuario 🎉
                            </button>
                        </motion.form>
                    ) : (
                        <motion.div key="user-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                            <div className="flex justify-between items-center mb-4">
                                <div className="search-bar flex-1 max-w-md">
                                    <Search size={18} />
                                    <input
                                        type="text"
                                        placeholder="Buscar usuarios..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                    />
                                </div>
                                {isAdmin && (
                                    <button onClick={() => setShowCreateForm(true)} className="btn btn-primary">
                                        <UserPlus size={18} /> Nuevo Usuario
                                    </button>
                                )}
                            </div>

                            <div className="admin-table-container">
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
                                        {filteredUsers.map(user => (
                                            <tr key={user.id}>
                                                <td>{user.username}</td>
                                                <td>{user.nombres} {user.apellidos}</td>
                                                <td>{user.email}</td>
                                                <td>
                                                    {isAdmin ? (
                                                        <select
                                                            className="role-select"
                                                            value={user.role}
                                                            onChange={(e) => handleUpdateRole(user.id, e.target.value, user.is_verified)}
                                                        >
                                                            <option value="user">User</option>
                                                            <option value="auditor">Auditor</option>
                                                            <option value="admin">Admin</option>
                                                        </select>
                                                    ) : <span className="badge">{user.role}</span>}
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
                                                        <button onClick={() => handleDelete(user.id)} className="btn-delete">
                                                            <Trash2 size={16} />
                                                        </button>
                                                    )}
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </motion.div>
                    )
                ) : (
                    <motion.div key="course-list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        {!selectedCourse ? (
                            <div className="course-grid">
                                {courses.map(course => (
                                    <motion.div
                                        key={course.id}
                                        className="course-card glass-card"
                                        whileHover={{ scale: 1.02, translateY: -5 }}
                                        onClick={() => handleSelectCourse(course)}
                                    >
                                        <div className="course-icon" style={{ backgroundColor: `${course.color}20`, color: course.color }}>
                                            <BookOpen size={24} />
                                        </div>
                                        <div className="course-info">
                                            <h4>{course.title}</h4>
                                            <p>{course.description}</p>
                                        </div>
                                        <div className="course-footer">
                                            <span className="badge">Gestionar Asignaciones</span>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        ) : (
                            <div className="assignment-view">
                                <button onClick={() => setSelectedCourse(null)} className="btn btn-secondary mb-4">
                                    &larr; Volver a Cursos
                                </button>

                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Panel de Asignados */}
                                    <div className="glass-card assignment-panel">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="flex items-center gap-2">
                                                <UserCheck size={20} className="text-accent-blue" />
                                                Usuarios Asignados
                                            </h3>
                                            <span className="badge">{courseAssignments.length} total</span>
                                        </div>
                                        <div className="assignment-list">
                                            {assignmentLoading ? (
                                                <div className="flex-center p-8"><Shield className="animate-spin" /></div>
                                            ) : courseAssignments.length > 0 ? (
                                                <table className="mini-table">
                                                    <thead>
                                                        <tr>
                                                            <th>Usuario</th>
                                                            <th>Fecha</th>
                                                            <th></th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {courseAssignments.map(as => (
                                                            <tr key={as.id}>
                                                                <td>
                                                                    <div className="font-bold">{as.username}</div>
                                                                    <div className="text-xs opacity-60">{as.nombres}</div>
                                                                </td>
                                                                <td className="text-xs">
                                                                    {new Date(as.assigned_at).toLocaleDateString()}
                                                                </td>
                                                                <td className="text-right">
                                                                    {isAdmin && (
                                                                        <button onClick={() => handleRemoveAssignment(as.id)} className="btn-icon text-error">
                                                                            <X size={14} />
                                                                        </button>
                                                                    )}
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            ) : (
                                                <p className="text-center p-8 opacity-60">No hay usuarios asignados a este curso.</p>
                                            )}
                                        </div>
                                    </div>

                                    {/* Panel de Nueva Asignación */}
                                    {isAdmin && (
                                        <div className="glass-card assignment-panel highlight">
                                            <div className="flex justify-between items-center mb-4">
                                                <h3>Asignar Nuevo Plan</h3>
                                                <div className="search-mini">
                                                    <Search size={14} />
                                                    <input
                                                        type="text"
                                                        placeholder="Filtrar..."
                                                        value={searchTerm}
                                                        onChange={(e) => setSearchTerm(e.target.value)}
                                                    />
                                                </div>
                                            </div>

                                            <div className="selectable-user-list scroll-shadow">
                                                {availableUsersForCourse.length === 0 ? (
                                                    <p className="text-center p-8 opacity-60">No hay más usuarios disponibles para asignar.</p>
                                                ) : (
                                                    <table className="mini-table assignment-table">
                                                        <thead>
                                                            <tr>
                                                                <th style={{ width: '40px' }}>
                                                                    <input
                                                                        type="checkbox"
                                                                        checked={currentFilteredAvailable.length > 0 && currentFilteredAvailable.every(u => selectedUsersForAssignment.includes(u.id))}
                                                                        onChange={() => handleSelectAllFiltered(currentFilteredAvailable)}
                                                                        className="custom-checkbox"
                                                                    />
                                                                </th>
                                                                <th>Personal</th>
                                                                <th>DNI</th>
                                                                <th>Email</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {currentFilteredAvailable.length === 0 ? (
                                                                <tr>
                                                                    <td colSpan="4" className="text-center p-4 opacity-50 italic">No se encontraron usuarios que coincidan</td>
                                                                </tr>
                                                            ) : (
                                                                currentFilteredAvailable.map(u => (
                                                                    <tr
                                                                        key={u.id}
                                                                        className={`selectable-row ${selectedUsersForAssignment.includes(u.id) ? 'selected' : ''}`}
                                                                        onClick={() => toggleUserSelection(u.id)}
                                                                    >
                                                                        <td>
                                                                            <input
                                                                                type="checkbox"
                                                                                checked={selectedUsersForAssignment.includes(u.id)}
                                                                                readOnly
                                                                                className="custom-checkbox"
                                                                            />
                                                                        </td>
                                                                        <td>
                                                                            <div className="flex items-center gap-2">
                                                                                <div className="user-initial-mini">{u.nombres[0]}</div>
                                                                                <div className="user-info-mini">
                                                                                    <strong>{u.nombres} {u.apellidos}</strong>
                                                                                    <span>@{u.username}</span>
                                                                                </div>
                                                                            </div>
                                                                        </td>
                                                                        <td className="text-xs font-mono">{u.dni}</td>
                                                                        <td className="text-xs opacity-70">{u.email}</td>
                                                                    </tr>
                                                                ))
                                                            )}
                                                        </tbody>
                                                    </table>
                                                )}
                                            </div>

                                            <div className="assignment-actions mt-4">
                                                <button
                                                    className="btn btn-primary w-full"
                                                    disabled={selectedUsersForAssignment.length === 0 || assignmentLoading}
                                                    onClick={handleAssignCourse}
                                                >
                                                    {assignmentLoading ? 'Procesando...' : `Asignar a ${selectedUsersForAssignment.length} usuarios`}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
};

export default AdminDashboard;
