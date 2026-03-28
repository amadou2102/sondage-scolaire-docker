import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link, router } from '@inertiajs/react';
import { useState } from 'react';

const QUESTION_TYPES = [
    { value: 'single_choice',   label: 'Choix unique' },
    { value: 'multiple_choice', label: 'Choix multiple' },
    { value: 'likert',          label: 'Echelle de Likert' },
    { value: 'rating',          label: 'Note / Etoiles' },
    { value: 'nps',             label: 'NPS (0-10)' },
    { value: 'short_text',      label: 'Texte court' },
    { value: 'long_text',       label: 'Texte long' },
    { value: 'date',            label: 'Date' },
    { value: 'number',          label: 'Nombre' },
];

const typeLabel = (type) => {
    const map = {
        single_choice: 'Choix unique', multiple_choice: 'Choix multiple',
        likert: 'Likert', rating: 'Note', nps: 'NPS',
        short_text: 'Texte court', long_text: 'Texte long',
        date: 'Date', number: 'Nombre',
    };
    return map[type] ?? type;
};

// ── Formulaire ajout section ─────────────────────────────────────────────────
function AddSectionForm({ survey }) {
    const { data, setData, post, processing, reset } = useForm({ title: '' });

    function submit(e) {
        e.preventDefault();
        post(route('sections.store', survey.id), { onSuccess: () => reset() });
    }

    return (
        <form onSubmit={submit} className="d-flex gap-2 mt-3">
            <input
                type="text"
                className="form-control"
                placeholder="Titre de la nouvelle section..."
                value={data.title}
                onChange={e => setData('title', e.target.value)}
            />
            <button type="submit" disabled={processing} className="btn btn-success text-nowrap">
                {processing ? <span className="spinner-border spinner-border-sm" /> : '+ Section'}
            </button>
        </form>
    );
}

// ── Formulaire ajout question ────────────────────────────────────────────────
function AddQuestionForm({ section, onCancel }) {
    const { data, setData, post, processing, reset } = useForm({
        label: '',
        type: 'single_choice',
        is_required: false,
        options: ['', ''],
    });

    const needsOptions = ['single_choice', 'multiple_choice'].includes(data.type);

    function addOption() { setData('options', [...data.options, '']); }
    function updateOption(i, v) {
        const u = [...data.options]; u[i] = v; setData('options', u);
    }
    function removeOption(i) {
        setData('options', data.options.filter((_, idx) => idx !== i));
    }

    function submit(e) {
        e.preventDefault();
        post(route('questions.store', section.id), {
            onSuccess: () => { reset(); onCancel(); }
        });
    }

    return (
        <div className="card border border-primary mt-3">
            <div className="card-body">
                <h6 className="text-primary mb-3">Nouvelle question</h6>
                <form onSubmit={submit}>
                    <div className="mb-2">
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            placeholder="Texte de la question *"
                            value={data.label}
                            onChange={e => setData('label', e.target.value)}
                            required
                        />
                    </div>
                    <div className="row mb-2 g-2">
                        <div className="col-md-8">
                            <select
                                className="form-select form-select-sm"
                                value={data.type}
                                onChange={e => setData('type', e.target.value)}
                            >
                                {QUESTION_TYPES.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <div className="form-check mt-1">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`req_new_${section.id}`}
                                    checked={data.is_required}
                                    onChange={e => setData('is_required', e.target.checked)}
                                />
                                <label className="form-check-label small" htmlFor={`req_new_${section.id}`}>
                                    Obligatoire
                                </label>
                            </div>
                        </div>
                    </div>

                    {needsOptions && (
                        <div className="mb-2">
                            <label className="form-label small fw-semibold text-muted">Options</label>
                            {data.options.map((opt, i) => (
                                <div key={i} className="d-flex gap-1 mb-1">
                                    <input
                                        type="text"
                                        className="form-control form-control-sm"
                                        placeholder={`Option ${i + 1}`}
                                        value={opt}
                                        onChange={e => updateOption(i, e.target.value)}
                                    />
                                    {data.options.length > 2 && (
                                        <button type="button" className="btn btn-outline-danger btn-sm" onClick={() => removeOption(i)}>
                                            &times;
                                        </button>
                                    )}
                                </div>
                            ))}
                            <button type="button" className="btn btn-outline-secondary btn-sm mt-1" onClick={addOption}>
                                + Option
                            </button>
                        </div>
                    )}

                    <div className="d-flex justify-content-end gap-2 mt-2">
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={onCancel}>
                            Annuler
                        </button>
                        <button type="submit" disabled={processing} className="btn btn-primary btn-sm">
                            {processing ? <span className="spinner-border spinner-border-sm" /> : 'Ajouter'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

// ── Ligne question avec edition inline ───────────────────────────────────────
function QuestionRow({ question, index }) {
    const [editing, setEditing] = useState(false);
    const { data, setData, patch, processing } = useForm({
        label:       question.label,
        type:        question.type,
        is_required: question.is_required,
    });

    function saveQuestion(e) {
        e.preventDefault();
        patch(route('questions.update', question.id), {
            onSuccess: () => setEditing(false)
        });
    }

    function deleteQuestion() {
        if (confirm('Supprimer cette question ?')) {
            router.delete(route('questions.destroy', question.id));
        }
    }

    if (editing) {
        return (
            <li className="list-group-item py-3">
                <form onSubmit={saveQuestion}>
                    <div className="mb-2">
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            value={data.label}
                            onChange={e => setData('label', e.target.value)}
                            required
                        />
                    </div>
                    <div className="row g-2 mb-2">
                        <div className="col-md-8">
                            <select
                                className="form-select form-select-sm"
                                value={data.type}
                                onChange={e => setData('type', e.target.value)}
                            >
                                {QUESTION_TYPES.map(t => (
                                    <option key={t.value} value={t.value}>{t.label}</option>
                                ))}
                            </select>
                        </div>
                        <div className="col-md-4">
                            <div className="form-check mt-1">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    checked={data.is_required}
                                    onChange={e => setData('is_required', e.target.checked)}
                                />
                                <label className="form-check-label small">Obligatoire</label>
                            </div>
                        </div>
                    </div>
                    <div className="d-flex gap-2">
                        <button type="submit" disabled={processing} className="btn btn-success btn-sm">
                            {processing ? <span className="spinner-border spinner-border-sm" /> : 'Sauvegarder'}
                        </button>
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setEditing(false)}>
                            Annuler
                        </button>
                    </div>
                </form>
            </li>
        );
    }

    return (
        <li className="list-group-item d-flex justify-content-between align-items-start py-3">
            <div className="d-flex gap-2 align-items-start">
                <span className="badge bg-secondary mt-1">{index + 1}</span>
                <div>
                    <div className="fw-medium">{question.label}</div>
                    <div className="d-flex gap-1 mt-1 flex-wrap">
                        <span className="badge bg-primary-subtle text-primary" style={{fontSize:'11px'}}>
                            {typeLabel(question.type)}
                        </span>
                        {question.is_required && (
                            <span className="badge bg-danger-subtle text-danger" style={{fontSize:'11px'}}>
                                Obligatoire
                            </span>
                        )}
                    </div>
                    {question.options && question.options.length > 0 && (
                        <div className="mt-1">
                            {question.options.map(opt => (
                                <span key={opt.id} className="badge bg-light text-dark border me-1" style={{fontSize:'11px'}}>
                                    {opt.label}
                                </span>
                            ))}
                        </div>
                    )}
                </div>
            </div>
            <div className="d-flex gap-1">
                <button className="btn btn-outline-primary btn-sm" onClick={() => setEditing(true)}>
                    ✏️
                </button>
                <button className="btn btn-outline-danger btn-sm" onClick={deleteQuestion}>
                    &times;
                </button>
            </div>
        </li>
    );
}

// ── Card section avec edition du titre ───────────────────────────────────────
function SectionCard({ section }) {
    const [showForm, setShowForm]       = useState(false);
    const [editingTitle, setEditingTitle] = useState(false);
    const { data, setData, patch, processing } = useForm({ title: section.title });

    function saveTitle(e) {
        e.preventDefault();
        patch(route('sections.update', section.id), {
            onSuccess: () => setEditingTitle(false)
        });
    }

    function deleteSection() {
        if (confirm('Supprimer cette section et toutes ses questions ?')) {
            router.delete(route('sections.destroy', section.id));
        }
    }

    return (
        <div className="card border-0 shadow-sm mb-3">
            <div className="card-header bg-light d-flex justify-content-between align-items-center py-3">
                {editingTitle ? (
                    <form onSubmit={saveTitle} className="d-flex gap-2 flex-grow-1 me-2">
                        <input
                            type="text"
                            className="form-control form-control-sm"
                            value={data.title}
                            onChange={e => setData('title', e.target.value)}
                            autoFocus
                        />
                        <button type="submit" disabled={processing} className="btn btn-success btn-sm text-nowrap">
                            {processing ? <span className="spinner-border spinner-border-sm" /> : 'OK'}
                        </button>
                        <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => setEditingTitle(false)}>
                            ✕
                        </button>
                    </form>
                ) : (
                    <span className="fw-semibold d-flex align-items-center gap-2">
                        <span className="badge bg-primary">{section.order}</span>
                        {section.title}
                        <button
                            className="btn btn-link btn-sm p-0 text-muted ms-1"
                            onClick={() => setEditingTitle(true)}
                            title="Renommer"
                        >
                            ✏️
                        </button>
                    </span>
                )}
                {!editingTitle && (
                    <button className="btn btn-outline-danger btn-sm" onClick={deleteSection}>
                        Supprimer
                    </button>
                )}
            </div>

            <div className="card-body p-0">
                {section.questions && section.questions.length > 0 ? (
                    <ul className="list-group list-group-flush">
                        {section.questions.map((q, qi) => (
                            <QuestionRow key={q.id} question={q} index={qi} />
                        ))}
                    </ul>
                ) : (
                    <p className="text-muted small text-center py-3 mb-0">
                        Aucune question. Ajoutez-en une ci-dessous.
                    </p>
                )}

                <div className="p-3">
                    <button
                        className="btn btn-outline-primary btn-sm w-100"
                        onClick={() => setShowForm(!showForm)}
                    >
                        {showForm ? 'Annuler' : '+ Ajouter une question'}
                    </button>
                    {showForm && <AddQuestionForm section={section} onCancel={() => setShowForm(false)} />}
                </div>
            </div>
        </div>
    );
}

// ── Page principale ──────────────────────────────────────────────────────────
export default function Edit({ survey }) {
    const { data, setData, patch, processing, errors } = useForm({
        title:        survey.title        ?? '',
        description:  survey.description  ?? '',
        status:       survey.status       ?? 'draft',
        is_anonymous: survey.is_anonymous ?? true,
        opens_at:     survey.opens_at     ?? '',
        closes_at:    survey.closes_at    ?? '',
    });

    function submit(e) {
        e.preventDefault();
        patch(route('surveys.update', survey.id));
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">Modifier — {survey.title}</h2>
                    <Link href={route('surveys.show', survey.id)} className="btn btn-outline-secondary btn-sm">
                        Voir le sondage
                    </Link>
                </div>
            }
        >
            <Head title="Modifier le sondage" />

            <div className="container py-4">
                <div className="row g-4">

                    {/* Colonne gauche */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-warning text-dark py-3">
                                <h6 className="mb-0">Informations generales</h6>
                            </div>
                            <div className="card-body p-4">
                                <form onSubmit={submit}>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Titre <span className="text-danger">*</span></label>
                                        <input type="text" className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                                            value={data.title} onChange={e => setData('title', e.target.value)} />
                                        {errors.title && <div className="invalid-feedback">{errors.title}</div>}
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Description</label>
                                        <textarea className="form-control" rows={2}
                                            value={data.description} onChange={e => setData('description', e.target.value)} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Statut</label>
                                        <select className="form-select" value={data.status} onChange={e => setData('status', e.target.value)}>
                                            <option value="draft">Brouillon</option>
                                            <option value="scheduled">Planifie</option>
                                            <option value="active">Actif</option>
                                            <option value="closed">Ferme</option>
                                            <option value="archived">Archive</option>
                                        </select>
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Date ouverture</label>
                                        <input type="datetime-local" className="form-control"
                                            value={data.opens_at} onChange={e => setData('opens_at', e.target.value)} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Date fermeture</label>
                                        <input type="datetime-local" className="form-control"
                                            value={data.closes_at} onChange={e => setData('closes_at', e.target.value)} />
                                    </div>
                                    <div className="mb-4">
                                        <div className="form-check form-switch">
                                            <input className="form-check-input" type="checkbox" id="is_anonymous"
                                                checked={data.is_anonymous} onChange={e => setData('is_anonymous', e.target.checked)} />
                                            <label className="form-check-label" htmlFor="is_anonymous">Sondage anonyme</label>
                                        </div>
                                    </div>
                                    <button type="submit" disabled={processing} className="btn btn-warning w-100">
                                        {processing ? <><span className="spinner-border spinner-border-sm me-2" />Enregistrement...</> : 'Enregistrer'}
                                    </button>
                                </form>
                            </div>
                        </div>
                    </div>

                    {/* Colonne droite */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-sm mb-3">
                            <div className="card-header bg-primary text-white py-3 d-flex justify-content-between align-items-center">
                                <h6 className="mb-0">Sections et questions</h6>
                                <span className="badge bg-white text-primary">
                                    {survey.sections ? survey.sections.length : 0} section(s)
                                </span>
                            </div>
                            <div className="card-body">
                                {survey.sections && survey.sections.length > 0 ? (
                                    survey.sections.map(section => (
                                        <SectionCard key={section.id} section={section} />
                                    ))
                                ) : (
                                    <div className="text-center text-muted py-4">
                                        <div className="fs-1">📂</div>
                                        <p>Aucune section. Ajoutez-en une ci-dessous.</p>
                                    </div>
                                )}
                                <AddSectionForm survey={survey} />
                            </div>
                        </div>
                    </div>

                </div>
            </div>
        </AuthenticatedLayout>
    );
}