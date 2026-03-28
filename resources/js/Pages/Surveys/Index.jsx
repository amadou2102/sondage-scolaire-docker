import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';

export default function Index({ surveys, auth }) {

    const canCreate = ['admin', 'super_admin', 'creator'].includes(auth.user.role);

    const statusBadge = (status) => {
        const map = {
            active:    'badge bg-success',
            draft:     'badge bg-secondary',
            scheduled: 'badge bg-info text-dark',
            closed:    'badge bg-danger',
            archived:  'badge bg-dark',
        };
        const labels = {
            active:    'Actif',
            draft:     'Brouillon',
            scheduled: 'Planifie',
            closed:    'Ferme',
            archived:  'Archive',
        };
        return <span className={map[status] ?? 'badge bg-secondary'}>{labels[status] ?? status}</span>;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">Mes sondages</h2>
                    {canCreate && (
                        <Link href={route('surveys.create')} className="btn btn-primary">
                            + Nouveau sondage
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Sondages" />

            <div className="container py-4">

                {/* Stats */}
                <div className="row g-3 mb-4">
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-primary">{surveys.length}</div>
                            <div className="text-muted small">Total sondages</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-success">
                                {surveys.filter(s => s.status === 'active').length}
                            </div>
                            <div className="text-muted small">Actifs</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-secondary">
                                {surveys.filter(s => s.status === 'draft').length}
                            </div>
                            <div className="text-muted small">Brouillons</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-danger">
                                {surveys.filter(s => s.status === 'closed').length}
                            </div>
                            <div className="text-muted small">Fermes</div>
                        </div>
                    </div>
                </div>

                {/* Liste */}
                {surveys.length === 0 ? (
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center py-5">
                            <div className="fs-1 mb-3">📋</div>
                            {canCreate ? (
                                <>
                                    <h5 className="text-muted">Aucun sondage pour le moment</h5>
                                    <p className="text-muted small">Creez votre premier sondage pour commencer.</p>
                                    <Link href={route('surveys.create')} className="btn btn-primary mt-2">
                                        Creer mon premier sondage
                                    </Link>
                                </>
                            ) : (
                                <>
                                    <h5 className="text-muted">Aucun sondage disponible</h5>
                                    <p className="text-muted small">Aucun sondage ne vous a ete assigne pour le moment.</p>
                                </>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="card border-0 shadow-sm">
                        <div className="card-header bg-white border-bottom py-3">
                            <h6 className="mb-0 fw-semibold">Liste des sondages</h6>
                        </div>
                        <div className="table-responsive">
                            <table className="table table-hover align-middle mb-0">
                                <thead className="table-light">
                                    <tr>
                                        <th>Titre</th>
                                        <th>Statut</th>
                                        <th>Anonyme</th>
                                        <th>Date ouverture</th>
                                        <th>Date fermeture</th>
                                        <th className="text-end">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {surveys.map(survey => (
                                        <tr key={survey.id}>
                                            <td>
                                                <div className="fw-semibold">{survey.title}</div>
                                                {survey.description && (
                                                    <div className="text-muted small">{survey.description.substring(0, 60)}...</div>
                                                )}
                                            </td>
                                            <td>{statusBadge(survey.status)}</td>
                                            <td>
                                                <span className={`badge ${survey.is_anonymous ? 'bg-success-subtle text-success' : 'bg-warning-subtle text-warning'}`}>
                                                    {survey.is_anonymous ? 'Oui' : 'Non'}
                                                </span>
                                            </td>
                                            <td className="text-muted small">
                                                {survey.opens_at ? new Date(survey.opens_at).toLocaleDateString('fr-FR') : '—'}
                                            </td>
                                            <td className="text-muted small">
                                                {survey.closes_at ? new Date(survey.closes_at).toLocaleDateString('fr-FR') : '—'}
                                            </td>
                                            <td className="text-end">
                                                {/* Respondent : bouton Repondre */}
                                                {!canCreate && survey.status === 'active' && (
                                                    <Link
                                                        href={route('surveys.show', survey.id)}
                                                        className="btn btn-sm btn-success me-1"
                                                    >
                                                        Repondre
                                                    </Link>
                                                )}

                                                {/* Admin/Creator : boutons Voir + Modifier */}
                                                {canCreate && (
                                                    <>
                                                        <Link
                                                            href={route('surveys.show', survey.id)}
                                                            className="btn btn-sm btn-outline-primary me-1"
                                                        >
                                                            Voir
                                                        </Link>
                                                        <Link
                                                            href={route('surveys.edit', survey.id)}
                                                            className="btn btn-sm btn-outline-secondary"
                                                        >
                                                            Modifier
                                                        </Link>
                                                    </>
                                                )}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}
            </div>
        </AuthenticatedLayout>
    );
}