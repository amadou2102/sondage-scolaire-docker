import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, router } from '@inertiajs/react';
import { useState } from 'react';

const ROLES = [
    { value: 'admin',      label: 'Administrateur', badge: 'bg-danger' },
    { value: 'creator',    label: 'Enseignant',      badge: 'bg-primary' },
    { value: 'reader',     label: 'Lecteur',         badge: 'bg-info text-dark' },
    { value: 'respondent', label: 'Eleve / Parent',  badge: 'bg-secondary' },
];

function RoleBadge({ role }) {
    const r = ROLES.find(r => r.value === role);
    return <span className={`badge ${r ? r.badge : 'bg-secondary'}`}>{r ? r.label : role}</span>;
}

function AddUserModal({ onClose }) {
    const { data, setData, post, processing, errors, reset } = useForm({
        nom: '', prenom: '', email: '', role: 'respondent', password: '',
    });

    function submit(e) {
        e.preventDefault();
        post(route('users.store'), {
            onSuccess: () => { reset(); onClose(); }
        });
    }

    return (
        <div className="modal show d-block" style={{background: 'rgba(0,0,0,0.5)'}}>
            <div className="modal-dialog">
                <div className="modal-content">
                    <div className="modal-header">
                        <h5 className="modal-title">Ajouter un utilisateur</h5>
                        <button className="btn-close" onClick={onClose} />
                    </div>
                    <form onSubmit={submit}>
                        <div className="modal-body">
                            <div className="row g-3">
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Nom</label>
                                    <input type="text" className={`form-control ${errors.nom ? 'is-invalid' : ''}`}
                                        value={data.nom} onChange={e => setData('nom', e.target.value)} />
                                    {errors.nom && <div className="invalid-feedback">{errors.nom}</div>}
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Prenom</label>
                                    <input type="text" className={`form-control ${errors.prenom ? 'is-invalid' : ''}`}
                                        value={data.prenom} onChange={e => setData('prenom', e.target.value)} />
                                    {errors.prenom && <div className="invalid-feedback">{errors.prenom}</div>}
                                </div>
                                <div className="col-12">
                                    <label className="form-label fw-semibold">Email</label>
                                    <input type="email" className={`form-control ${errors.email ? 'is-invalid' : ''}`}
                                        value={data.email} onChange={e => setData('email', e.target.value)} />
                                    {errors.email && <div className="invalid-feedback">{errors.email}</div>}
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Role</label>
                                    <select className="form-select" value={data.role} onChange={e => setData('role', e.target.value)}>
                                        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                    </select>
                                </div>
                                <div className="col-md-6">
                                    <label className="form-label fw-semibold">Mot de passe</label>
                                    <input type="password" className={`form-control ${errors.password ? 'is-invalid' : ''}`}
                                        value={data.password} onChange={e => setData('password', e.target.value)} />
                                    {errors.password && <div className="invalid-feedback">{errors.password}</div>}
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer">
                            <button type="button" className="btn btn-outline-secondary" onClick={onClose}>Annuler</button>
                            <button type="submit" disabled={processing} className="btn btn-primary">
                                {processing ? <span className="spinner-border spinner-border-sm me-2" /> : null}
                                Creer
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

export default function Index({ users, auth }) {
    const [showModal, setShowModal] = useState(false);
    const [editUser, setEditUser]   = useState(null);

    const { data, setData, patch, processing } = useForm({
        nom: '', prenom: '', role: 'respondent',
    });

    function startEdit(user) {
        setEditUser(user.id);
        setData({ nom: user.nom, prenom: user.prenom, role: user.role });
    }

    function saveEdit(userId) {
        patch(route('users.update', userId), {
            onSuccess: () => setEditUser(null)
        });
    }

    function deleteUser(userId) {
        if (confirm('Supprimer cet utilisateur ?')) {
            router.delete(route('users.destroy', userId));
        }
    }

    function toggleActive(userId) {
        router.patch(route('users.toggle', userId));
    }

    const roleStats = ROLES.map(r => ({
        ...r,
        count: users.filter(u => u.role === r.value).length
    }));

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">Gestion des utilisateurs</h2>
                    <button className="btn btn-primary" onClick={() => setShowModal(true)}>
                        + Ajouter un utilisateur
                    </button>
                </div>
            }
        >
            <Head title="Utilisateurs" />

            {showModal && <AddUserModal onClose={() => setShowModal(false)} />}

            <div className="container py-4">

                {/* Stats */}
                <div className="row g-3 mb-4">
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-primary">{users.length}</div>
                            <div className="text-muted small">Total utilisateurs</div>
                        </div>
                    </div>
                    {roleStats.map(r => (
                        <div key={r.value} className="col-md-3">
                            <div className="card border-0 shadow-sm text-center p-3">
                                <div className="fs-2 fw-bold text-secondary">{r.count}</div>
                                <div className="text-muted small">{r.label}s</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Table */}
                <div className="card border-0 shadow-sm">
                    <div className="card-header bg-white border-bottom py-3">
                        <h6 className="mb-0 fw-semibold">Liste des utilisateurs</h6>
                    </div>
                    <div className="table-responsive">
                        <table className="table table-hover align-middle mb-0">
                            <thead className="table-light">
                                <tr>
                                    <th>Nom complet</th>
                                    <th>Email</th>
                                    <th>Role</th>
                                    <th>Statut</th>
                                    <th className="text-end">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {users.map(user => (
                                    <tr key={user.id}>
                                        {editUser === user.id ? (
                                            <>
                                                <td colSpan={2}>
                                                    <div className="d-flex gap-2">
                                                        <input type="text" className="form-control form-control-sm"
                                                            value={data.nom} onChange={e => setData('nom', e.target.value)}
                                                            placeholder="Nom" />
                                                        <input type="text" className="form-control form-control-sm"
                                                            value={data.prenom} onChange={e => setData('prenom', e.target.value)}
                                                            placeholder="Prenom" />
                                                    </div>
                                                </td>
                                                <td>
                                                    <select className="form-select form-select-sm"
                                                        value={data.role} onChange={e => setData('role', e.target.value)}>
                                                        {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                                                    </select>
                                                </td>
                                                <td></td>
                                                <td className="text-end">
                                                    <button className="btn btn-success btn-sm me-1" onClick={() => saveEdit(user.id)}>
                                                        {processing ? <span className="spinner-border spinner-border-sm" /> : 'OK'}
                                                    </button>
                                                    <button className="btn btn-outline-secondary btn-sm" onClick={() => setEditUser(null)}>
                                                        Annuler
                                                    </button>
                                                </td>
                                            </>
                                        ) : (
                                            <>
                                                <td>
                                                    <div className="fw-semibold">{user.prenom} {user.nom}</div>
                                                </td>
                                                <td className="text-muted small">{user.email}</td>
                                                <td><RoleBadge role={user.role} /></td>
                                                <td>
                                                    <span className={`badge ${user.is_active ? 'bg-success' : 'bg-secondary'}`}>
                                                        {user.is_active ? 'Actif' : 'Inactif'}
                                                    </span>
                                                </td>
                                                <td className="text-end">
                                                    <button className="btn btn-outline-primary btn-sm me-1" onClick={() => startEdit(user)}>
                                                        Modifier
                                                    </button>
                                                    <button
                                                        className={`btn btn-sm me-1 ${user.is_active ? 'btn-outline-warning' : 'btn-outline-success'}`}
                                                        onClick={() => toggleActive(user.id)}
                                                    >
                                                        {user.is_active ? 'Desactiver' : 'Activer'}
                                                    </button>
                                                    {user.id !== auth.user.id && (
                                                        <button className="btn btn-outline-danger btn-sm" onClick={() => deleteUser(user.id)}>
                                                            Supprimer
                                                        </button>
                                                    )}
                                                </td>
                                            </>
                                        )}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}