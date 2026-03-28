import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard({ stats }) {
    const { auth } = usePage().props;
    const user = auth.user;

    const canCreate = ['admin', 'super_admin', 'creator'].includes(user.role);
    const canManage = ['admin', 'super_admin'].includes(user.role);

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <div>
                        <h2 className="h5 mb-0 fw-semibold">
                            Bonjour, {user.prenom} {user.nom} 👋
                        </h2>
                        <p className="text-muted small mb-0 mt-1">
                            Bienvenue sur votre tableau de bord
                        </p>
                    </div>
                    {canCreate && (
                        <Link href={route('surveys.create')} className="btn btn-primary">
                            + Nouveau sondage
                        </Link>
                    )}
                </div>
            }
        >
            <Head title="Tableau de bord" />

            <div className="container py-4">

                {/* Stats cards */}
              
                <div className="row g-3 mb-4">
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center gap-3">
                                <div
                                    className="rounded-3 bg-primary bg-opacity-10 d-flex align-items-center justify-content-center"
                                    style={{width:'52px', height:'52px', fontSize:'24px', flexShrink:0}}
                                >
                                    📋
                                </div>
                                <div>
                                    <div className="fs-3 fw-bold text-primary">
                                        {stats ? stats.totalSurveys : '—'}
                                    </div>
                                    <div className="text-muted small">Sondages</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center gap-3">
                                <div
                                    className="rounded-3 bg-success bg-opacity-10 d-flex align-items-center justify-content-center"
                                    style={{width:'52px', height:'52px', fontSize:'24px', flexShrink:0}}
                                >
                                    ✅
                                </div>
                                <div>
                                    <div className="fs-3 fw-bold text-success">
                                        {stats ? stats.activeSurveys : '—'}
                                    </div>
                                    <div className="text-muted small">Actifs</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm h-100">
                            <div className="card-body d-flex align-items-center gap-3">
                                <div
                                    className="rounded-3 bg-info bg-opacity-10 d-flex align-items-center justify-content-center"
                                    style={{width:'52px', height:'52px', fontSize:'24px', flexShrink:0}}
                                >
                                    💬
                                </div>
                                <div>
                                    <div className="fs-3 fw-bold text-info">
                                        {stats ? stats.totalResponses : '—'}
                                    </div>
                                    <div className="text-muted small">Reponses</div>
                                </div>
                            </div>
                        </div>
                    </div>
                    
                </div>

                <div className="row g-4">

                    {/* Sondages recents */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                                <h6 className="mb-0 fw-semibold">Sondages recents</h6>
                                <Link href={route('surveys.index')} className="btn btn-sm btn-outline-primary">
                                    Voir tout
                                </Link>
                            </div>
                            <div className="card-body p-0">
                                {stats && stats.recentSurveys && stats.recentSurveys.length > 0 ? (
                                    <ul className="list-group list-group-flush">
                                        {stats.recentSurveys.map(survey => (
                                            <li key={survey.id} className="list-group-item d-flex justify-content-between align-items-center py-3 px-4">
                                                <div>
                                                    <div className="fw-semibold">{survey.title}</div>
                                                    <div className="text-muted small mt-1">
                                                        {survey.response_sessions_count ?? 0} reponse(s)
                                                    </div>
                                                </div>
                                                <div className="d-flex align-items-center gap-2">
                                                    <span className={`badge ${
                                                        survey.status === 'active'    ? 'bg-success' :
                                                        survey.status === 'draft'     ? 'bg-secondary' :
                                                        survey.status === 'closed'    ? 'bg-danger' :
                                                        'bg-warning text-dark'
                                                    }`}>
                                                        {survey.status === 'active'    ? 'Actif' :
                                                         survey.status === 'draft'     ? 'Brouillon' :
                                                         survey.status === 'closed'    ? 'Ferme' :
                                                         survey.status}
                                                    </span>
                                                    <Link
                                                        href={`/surveys/${survey.id}`}
                                                        className="btn btn-sm btn-outline-primary"
                                                    >
                                                        Voir
                                                    </Link>
                                                </div>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-5 text-muted">
                                        <div className="fs-1 mb-2">📋</div>
                                        <p className="mb-2">Aucun sondage pour le moment</p>
                                        {canCreate && (
                                            <Link href={route('surveys.create')} className="btn btn-primary btn-sm">
                                                Creer un sondage
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Panneau droit */}
                    <div className="col-lg-4">

                        {/* Profil */}
                        <div className="card border-0 shadow-sm mb-3">
                            <div className="card-body text-center py-4">
                                <div
                                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold mx-auto mb-3"
                                    style={{width:'64px', height:'64px', fontSize:'24px'}}
                                >
                                    {user.prenom ? user.prenom[0].toUpperCase() : user.email[0].toUpperCase()}
                                </div>
                                <h6 className="fw-bold mb-1">{user.prenom} {user.nom}</h6>
                                <p className="text-muted small mb-2">{user.email}</p>
                                <span className={`badge ${
                                    user.role === 'admin'      ? 'bg-warning text-dark' :
                                    user.role === 'creator'    ? 'bg-primary' :
                                    user.role === 'reader'     ? 'bg-info text-dark' :
                                    user.role === 'super_admin'? 'bg-danger' :
                                    'bg-secondary'
                                }`}>
                                    {user.role === 'admin'       ? 'Administrateur' :
                                     user.role === 'creator'     ? 'Enseignant' :
                                     user.role === 'reader'      ? 'Lecteur' :
                                     user.role === 'super_admin' ? 'Super Admin' :
                                     'Eleve / Parent'}
                                </span>
                            </div>
                        </div>

                        {/* Actions rapides */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom py-3">
                                <h6 className="mb-0 fw-semibold">Actions rapides</h6>
                            </div>
                            <div className="card-body d-grid gap-2">
                                <Link href={route('surveys.index')} className="btn btn-outline-primary btn-sm">
                                    Voir mes sondages
                                </Link>
                                {canCreate && (
                                    <Link href={route('surveys.create')} className="btn btn-outline-success btn-sm">
                                        Creer un sondage
                                    </Link>
                                )}
                                {canManage && (
                                    <Link href="/users" className="btn btn-outline-warning btn-sm">
                                        Gerer les utilisateurs
                                    </Link>
                                )}
                                <Link href={route('profile.edit')} className="btn btn-outline-secondary btn-sm">
                                    Mon profil
                                </Link>
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}