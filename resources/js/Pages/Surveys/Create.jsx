import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, useForm, Link } from '@inertiajs/react';

export default function Create() {
    const { data, setData, post, processing, errors } = useForm({
        title: '',
        description: '',
        is_anonymous: true,
        opens_at: '',
        closes_at: '',
    });

    function submit(e) {
        e.preventDefault();
        post(route('surveys.store'));
    }

    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">Nouveau sondage</h2>
                    <Link href={route('surveys.index')} className="btn btn-outline-secondary btn-sm">
                        Retour
                    </Link>
                </div>
            }
        >
            <Head title="Creer un sondage" />

            <div className="container py-4">
                <div className="row justify-content-center">
                    <div className="col-lg-7">
                        <div className="card border-0 shadow-sm">
                            <div className="card-header bg-primary text-white py-3">
                                <h6 className="mb-0">
                                    <span className="me-2">📋</span>
                                    Informations du sondage
                                </h6>
                            </div>
                            <div className="card-body p-4">
                                <form onSubmit={submit}>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">
                                            Titre du sondage <span className="text-danger">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            className={`form-control ${errors.title ? 'is-invalid' : ''}`}
                                            value={data.title}
                                            onChange={e => setData('title', e.target.value)}
                                            placeholder="Ex: Evaluation des cours - Trimestre 1"
                                        />
                                        {errors.title && (
                                            <div className="invalid-feedback">{errors.title}</div>
                                        )}
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold">Description</label>
                                        <textarea
                                            className="form-control"
                                            rows={3}
                                            value={data.description}
                                            onChange={e => setData('description', e.target.value)}
                                            placeholder="Decrivez l objectif de ce sondage..."
                                        />
                                    </div>

                                    <div className="row mb-3">
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Date d ouverture</label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                value={data.opens_at}
                                                onChange={e => setData('opens_at', e.target.value)}
                                            />
                                        </div>
                                        <div className="col-md-6">
                                            <label className="form-label fw-semibold">Date de fermeture</label>
                                            <input
                                                type="datetime-local"
                                                className="form-control"
                                                value={data.closes_at}
                                                onChange={e => setData('closes_at', e.target.value)}
                                            />
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <div className="form-check form-switch">
                                            <input
                                                className="form-check-input"
                                                type="checkbox"
                                                id="is_anonymous"
                                                checked={data.is_anonymous}
                                                onChange={e => setData('is_anonymous', e.target.checked)}
                                            />
                                            <label className="form-check-label" htmlFor="is_anonymous">
                                                Sondage anonyme
                                                <span className="text-muted small ms-2">
                                                    (les identités des répondants ne seront pas enregistrées)
                                                </span>
                                            </label>
                                        </div>
                                    </div>

                                    <hr />

                                    <div className="d-flex justify-content-end gap-2">
                                        <Link
                                            href={route('surveys.index')}
                                            className="btn btn-outline-secondary"
                                        >
                                            Annuler
                                        </Link>
                                        <button
                                            type="submit"
                                            disabled={processing}
                                            className="btn btn-primary"
                                        >
                                            {processing ? (
                                                <>
                                                    <span className="spinner-border spinner-border-sm me-2" />
                                                    Creation...
                                                </>
                                            ) : (
                                                'Créer le sondage'
                                            )}
                                        </button>
                                    </div>

                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
