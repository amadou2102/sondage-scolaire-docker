import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';


import { Head, Link, usePage, useForm } from '@inertiajs/react';
import { useState } from 'react';


export default function Show({ survey, token, auth }) {
    const [copied, setCopied] = useState(false);

    const [showEmailForm, setShowEmailForm] = useState(false);
    const [emails, setEmails] = useState('');
    const [sending, setSending] = useState(false);
    const emailForm = useForm({ emails: '' });


    const publicUrl = token ? `${window.location.origin}/s/${token}` : null;

    const canEdit = ['admin', 'super_admin'].includes(auth.user.role) ||
                    survey.created_by === auth.user.id;

    function copyLink() {
        if (!publicUrl) return;
        navigator.clipboard.writeText(publicUrl).then(() => {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        });
    }

    const statusBadge = (status) => {
        const map = {
            active:    'badge bg-success',
            draft:     'badge bg-secondary',
            scheduled: 'badge bg-info text-dark',
            closed:    'badge bg-danger',
            archived:  'badge bg-dark',
        };
        const labels = {
            active: 'Actif', draft: 'Brouillon',
            scheduled: 'Planifie', closed: 'Ferme', archived: 'Archive',
        };
        return <span className={map[status] ?? 'badge bg-secondary'}>{labels[status] ?? status}</span>;
    };

    const typeLabel = (type) => {
        const map = {
            single_choice: 'Choix unique', multiple_choice: 'Choix multiple',
            likert: 'Likert', rating: 'Note', nps: 'NPS',
            short_text: 'Texte court', long_text: 'Texte long',
            date: 'Date', number: 'Nombre', ranking: 'Classement',
            matrix: 'Matrice', file_upload: 'Fichier', info: 'Information',
        };
        return map[type] ?? type;
    };

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">{survey.title}</h2>
                    <div className="d-flex gap-2">
                        {canEdit && (
                            <Link href={route('surveys.edit', survey.id)} className="btn btn-outline-warning btn-sm">
                                Modifier
                            </Link>
                        )}
                        <Link href={route('surveys.index')} className="btn btn-outline-secondary btn-sm">
                            Retour
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={survey.title} />

            <div className="container py-4">
                <div className="row g-4">

                    {/* Colonne gauche */}
                    <div className="col-lg-4">

                        {/* Infos générales */}
                        <div className="card border-0 shadow-sm mb-3">
                            <div className="card-header bg-white border-bottom fw-semibold py-3">
                                Informations
                            </div>
                            <div className="card-body">
                                <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Statut</small>
                                    {statusBadge(survey.status)}
                                </div>
                                <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Anonyme</small>
                                    <span className={`badge ${survey.is_anonymous ? 'bg-success' : 'bg-warning text-dark'}`}>
                                        {survey.is_anonymous ? 'Oui' : 'Non'}
                                    </span>
                                </div>
                                <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Date ouverture</small>
                                    <span className="fw-medium">
                                        {survey.opens_at ? new Date(survey.opens_at).toLocaleDateString('fr-FR') : '—'}
                                    </span>
                                </div>
                                <div className="mb-3">
                                    <small className="text-muted d-block mb-1">Date fermeture</small>
                                    <span className="fw-medium">
                                        {survey.closes_at ? new Date(survey.closes_at).toLocaleDateString('fr-FR') : '—'}
                                    </span>
                                </div>
                                {survey.description && (
                                    <div>
                                        <small className="text-muted d-block mb-1">Description</small>
                                        <p className="mb-0 small">{survey.description}</p>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Lien de partage */}
                        {publicUrl && (
                            <div className="card border-0 shadow-sm mb-3">
                                <div className="card-header bg-white border-bottom fw-semibold py-3">
                                    Lien de partage
                                </div>
                                <div className="card-body">
                                    <div className="input-group mb-2">
                                        <input
                                            type="text"
                                            className="form-control form-control-sm"
                                            value={publicUrl}
                                            readOnly
                                            style={{fontSize:'11px'}}
                                        />
                                        <button
                                            className={`btn btn-sm ${copied ? 'btn-success' : 'btn-outline-primary'}`}
                                            onClick={copyLink}
                                        >
                                            {copied ? '✓ Copie' : 'Copier'}
                                        </button>
                                    </div>
                                    <a
                                        href={publicUrl}
                                        target="_blank"
                                        className="btn btn-outline-success btn-sm w-100"
                                        rel="noreferrer"
                                    >
                                        Ouvrir le sondage
                                    </a>
                                </div>
                            </div>
                        )}


                        {/* Formulaire d'envoi par email — seulement si l'utilisateur peut éditer le sondage */ }
                        {canEdit && (
                            <div className="card border-0 shadow-sm mb-3">
                                <div className="card-header bg-white border-bottom fw-semibold py-3">
                                    Envoyer par email
                                </div>
                                <div className="card-body">
                                    {!showEmailForm ? (
                                        <button
                                            className="btn btn-outline-primary btn-sm w-100"
                                            onClick={() => setShowEmailForm(true)}
                                        >
                                            Envoyer les invitations
                                        </button>
                                    ) : (
                                        <div>
                                            <div className="mb-2">
                                                <label className="form-label small fw-semibold">
                                                    Adresses email
                                                </label>
                                                <textarea
                                                    className="form-control form-control-sm"
                                                    rows={4}
                                                    placeholder="email1@exemple.com, email2@exemple.com"
                                                    value={emailForm.data.emails}
                                                    onChange={e => emailForm.setData('emails', e.target.value)}
                                                />
                                                <div className="text-muted" style={{fontSize:'11px'}}>
                                                    Separez les emails par des virgules
                                                </div>
                                            </div>
                                            <div className="d-flex gap-2">
                                                <button
                                                    type="button"
                                                    disabled={emailForm.processing}
                                                    className="btn btn-primary btn-sm flex-grow-1"
                                                    onClick={() => emailForm.post(`/surveys/${survey.id}/send-invitations`, {
                                                        onSuccess: () => {
                                                            setShowEmailForm(false);
                                                            emailForm.reset();
                                                        }
                                                    })}
                                                >
                                                    {emailForm.processing ? (
                                                        <><span className="spinner-border spinner-border-sm me-2" />Envoi...</>
                                                    ) : 'Envoyer'}
                                                </button>
                                                <button
                                                    type="button"
                                                    className="btn btn-outline-secondary btn-sm"
                                                    onClick={() => setShowEmailForm(false)}
                                                >
                                                    Annuler
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* Actions */}
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom fw-semibold py-3">
                                Actions
                            </div>
                            <div className="card-body d-grid gap-2">
                                <a
                                    href={`/surveys/${survey.id}/results`}
                                    className="btn btn-outline-success btn-sm"
                                >
                                    Voir les resultats
                                </a>
                                {canEdit && (
                                    <Link
                                        href={route('surveys.edit', survey.id)}
                                        className="btn btn-outline-primary btn-sm"
                                    >
                                        Modifier le sondage
                                    </Link>
                                )}
                                <a
                                    href={`/surveys/${survey.id}/export/pdf`}
                                    className="btn btn-outline-danger btn-sm"
                                >
                                    Exporter PDF
                                </a>
                                {canEdit && (
                                    <Link
                                        href={route('surveys.destroy', survey.id)}
                                        method="delete"
                                        as="button"
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={e => !confirm('Supprimer ce sondage ?') && e.preventDefault()}
                                    >
                                        Supprimer
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Colonne droite — Sections & Questions */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                                <span className="fw-semibold">Sections et questions</span>
                                <span className="badge bg-primary-subtle text-primary">
                                    {survey.sections ? survey.sections.length : 0} section(s)
                                </span>
                            </div>
                            <div className="card-body">
                                {survey.sections && survey.sections.length > 0 ? (
                                    <div className="accordion" id="sectionsAccordion">
                                        {survey.sections.map((section, si) => (
                                            <div className="accordion-item border mb-2 rounded" key={section.id}>
                                                <h2 className="accordion-header">
                                                    <button
                                                        className="accordion-button collapsed fw-semibold"
                                                        type="button"
                                                        data-bs-toggle="collapse"
                                                        data-bs-target={`#section${si}`}
                                                    >
                                                        Section {si + 1} — {section.title ?? 'Sans titre'}
                                                        <span className="badge bg-secondary ms-2">
                                                            {section.questions ? section.questions.length : 0} question(s)
                                                        </span>
                                                    </button>
                                                </h2>
                                                <div id={`section${si}`} className="accordion-collapse collapse">
                                                    <div className="accordion-body p-0">
                                                        {section.questions && section.questions.length > 0 ? (
                                                            <ul className="list-group list-group-flush">
                                                                {section.questions.map((q, qi) => (
                                                                    <li key={q.id} className="list-group-item d-flex align-items-start gap-3 py-3">
                                                                        <span className="badge bg-primary-subtle text-primary mt-1">
                                                                            {typeLabel(q.type)}
                                                                        </span>
                                                                        <div>
                                                                            <div className="fw-medium small">{q.label}</div>
                                                                            <div className="d-flex gap-1 mt-1 flex-wrap">
                                                                                {q.is_required && (
                                                                                    <span className="badge bg-danger-subtle text-danger" style={{fontSize:'10px'}}>
                                                                                        Obligatoire
                                                                                    </span>
                                                                                )}
                                                                                {q.options && q.options.map(opt => (
                                                                                    <span key={opt.id} className="badge bg-light text-dark border" style={{fontSize:'10px'}}>
                                                                                        {opt.label}
                                                                                    </span>
                                                                                ))}
                                                                            </div>
                                                                        </div>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        ) : (
                                                            <div className="text-center text-muted py-3 small">
                                                                Aucune question dans cette section.
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-5 text-muted">
                                        <div className="fs-1 mb-2">❓</div>
                                        <p className="mb-1">Aucune section pour ce sondage.</p>
                                        {canEdit && (
                                            <Link href={route('surveys.edit', survey.id)} className="btn btn-primary btn-sm mt-2">
                                                Ajouter des questions
                                            </Link>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}