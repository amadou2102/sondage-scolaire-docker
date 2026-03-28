import { Head, useForm } from '@inertiajs/react';
import { useState } from 'react';

export default function Repondre({ survey, token }) {
    const { data, setData, post, processing } = useForm({ responses: {} });
    const [currentSection, setCurrentSection] = useState(0);

    const sections = survey.sections ?? [];
    const isLast = currentSection === sections.length - 1;

    function handleChange(questionId, value) {
        setData('responses', { ...data.responses, [questionId]: value });
    }

    function handleCheckbox(questionId, optionId, checked) {
        const current = data.responses[questionId] ?? [];
        const updated = checked
            ? [...current, optionId]
            : current.filter(id => id !== optionId);
        setData('responses', { ...data.responses, [questionId]: updated });
    }

    function submit(e) {
        e.preventDefault();
        post(route('survey.public.store', token));
    }

    function renderQuestion(question) {
        const qid = question.id;

        switch (question.type) {
            case 'single_choice':
                return (
                    <div className="d-flex flex-column gap-2 mt-2">
                        {question.options.map(opt => (
                            <div key={opt.id} className="form-check">
                                <input
                                    className="form-check-input"
                                    type="radio"
                                    name={`q_${qid}`}
                                    id={`opt_${opt.id}`}
                                    value={opt.id}
                                    checked={data.responses[qid] == opt.id}
                                    onChange={() => handleChange(qid, opt.id)}
                                />
                                <label className="form-check-label" htmlFor={`opt_${opt.id}`}>
                                    {opt.label}
                                </label>
                            </div>
                        ))}
                    </div>
                );

            case 'multiple_choice':
                return (
                    <div className="d-flex flex-column gap-2 mt-2">
                        {question.options.map(opt => (
                            <div key={opt.id} className="form-check">
                                <input
                                    className="form-check-input"
                                    type="checkbox"
                                    id={`opt_${opt.id}`}
                                    checked={(data.responses[qid] ?? []).includes(opt.id)}
                                    onChange={e => handleCheckbox(qid, opt.id, e.target.checked)}
                                />
                                <label className="form-check-label" htmlFor={`opt_${opt.id}`}>
                                    {opt.label}
                                </label>
                            </div>
                        ))}
                    </div>
                );

            case 'likert':
                return (
                    <div className="mt-3">
                        <div className="d-flex justify-content-between text-muted small mb-2">
                            <span>Pas du tout</span>
                            <span>Tout a fait</span>
                        </div>
                        <div className="d-flex justify-content-between gap-2">
                            {[1, 2, 3, 4, 5].map(n => (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => handleChange(qid, n)}
                                    className={`btn flex-fill ${data.responses[qid] == n ? 'btn-primary' : 'btn-outline-primary'}`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case 'nps':
                return (
                    <div className="mt-3">
                        <div className="d-flex justify-content-between text-muted small mb-2">
                            <span>Pas du tout probable</span>
                            <span>Tres probable</span>
                        </div>
                        <div className="d-flex gap-1 flex-wrap">
                            {[0,1,2,3,4,5,6,7,8,9,10].map(n => (
                                <button
                                    key={n}
                                    type="button"
                                    onClick={() => handleChange(qid, n)}
                                    className={`btn btn-sm flex-fill ${data.responses[qid] == n ? 'btn-primary' : 'btn-outline-secondary'}`}
                                >
                                    {n}
                                </button>
                            ))}
                        </div>
                    </div>
                );

            case 'rating':
                return (
                    <div className="d-flex gap-2 mt-2">
                        {[1,2,3,4,5].map(n => (
                            <button
                                key={n}
                                type="button"
                                onClick={() => handleChange(qid, n)}
                                className="btn btn-link p-0 fs-3"
                            >
                                {data.responses[qid] >= n ? '⭐' : '☆'}
                            </button>
                        ))}
                    </div>
                );

            case 'long_text':
                return (
                    <textarea
                        className="form-control mt-2"
                        rows={4}
                        placeholder="Votre reponse..."
                        value={data.responses[qid] ?? ''}
                        onChange={e => handleChange(qid, e.target.value)}
                    />
                );

            case 'number':
                return (
                    <input
                        type="number"
                        className="form-control mt-2"
                        value={data.responses[qid] ?? ''}
                        onChange={e => handleChange(qid, e.target.value)}
                    />
                );

            case 'date':
                return (
                    <input
                        type="date"
                        className="form-control mt-2"
                        value={data.responses[qid] ?? ''}
                        onChange={e => handleChange(qid, e.target.value)}
                    />
                );

            default:
                return (
                    <input
                        type="text"
                        className="form-control mt-2"
                        placeholder="Votre reponse..."
                        value={data.responses[qid] ?? ''}
                        onChange={e => handleChange(qid, e.target.value)}
                    />
                );
        }
    }

    return (
        <div className="min-vh-100 bg-light">
            <Head title={survey.title} />

            {/* Header */}
            <div className="bg-primary text-white py-4">
                <div className="container">
                    <h1 className="h4 mb-1">{survey.title}</h1>
                    {survey.description && (
                        <p className="mb-0 opacity-75">{survey.description}</p>
                    )}
                </div>
            </div>

            {/* Barre de progression */}
            {sections.length > 1 && (
                <div className="bg-white border-bottom">
                    <div className="container py-2">
                        <div className="d-flex align-items-center gap-3">
                            <small className="text-muted text-nowrap">
                                Section {currentSection + 1} / {sections.length}
                            </small>
                            <div className="progress flex-grow-1" style={{height: '6px'}}>
                                <div
                                    className="progress-bar bg-primary"
                                    style={{width: `${((currentSection + 1) / sections.length) * 100}%`}}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="container py-4">
                <form onSubmit={submit}>

                    {/* Message de bienvenue — section 0 */}
                    {currentSection === 0 && survey.welcome_message && (
                        <div className="alert alert-info mb-4">
                            {survey.welcome_message}
                        </div>
                    )}

                    {/* Section courante */}
                    {sections.length > 0 && (
                        <div className="card border-0 shadow-sm mb-4">
                            {sections[currentSection].title && (
                                <div className="card-header bg-white border-bottom py-3">
                                    <h5 className="mb-0 fw-semibold">
                                        {sections[currentSection].title}
                                    </h5>
                                    {sections[currentSection].description && (
                                        <p className="text-muted small mb-0 mt-1">
                                            {sections[currentSection].description}
                                        </p>
                                    )}
                                </div>
                            )}
                            <div className="card-body p-4">
                                {sections[currentSection].questions?.map((question, qi) => (
                                    <div key={question.id} className={`${qi > 0 ? 'mt-4 pt-4 border-top' : ''}`}>
                                        <div className="d-flex gap-2 align-items-start">
                                            <span className="badge bg-primary mt-1">{qi + 1}</span>
                                            <div className="flex-grow-1">
                                                <p className="fw-semibold mb-1">
                                                    {question.label}
                                                    {question.is_required && (
                                                        <span className="text-danger ms-1">*</span>
                                                    )}
                                                </p>
                                                {renderQuestion(question)}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Navigation */}
                    <div className="d-flex justify-content-between">
                        {currentSection > 0 ? (
                            <button
                                type="button"
                                className="btn btn-outline-secondary"
                                onClick={() => setCurrentSection(currentSection - 1)}
                            >
                                Precedent
                            </button>
                        ) : <div />}

                        {isLast ? (
                            <button
                                type="submit"
                                disabled={processing}
                                className="btn btn-success px-5"
                            >
                                {processing ? (
                                    <><span className="spinner-border spinner-border-sm me-2" />Envoi...</>
                                ) : 'Soumettre mes reponses'}
                            </button>
                        ) : (
                            <button
                                type="button"
                                className="btn btn-primary"
                                onClick={() => setCurrentSection(currentSection + 1)}
                            >
                                Suivant
                            </button>
                        )}
                    </div>

                </form>
            </div>
        </div>
    );
}