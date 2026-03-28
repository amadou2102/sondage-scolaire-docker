import { Head, Link } from '@inertiajs/react';

export default function Ferme({ message }) {
    return (
        <div className="min-vh-100 bg-light d-flex align-items-center justify-content-center">
            <Head title="Sondage ferme" />
            <div className="text-center p-5">
                <div style={{fontSize: '80px'}} className="mb-4">🔒</div>
                <h2 className="fw-bold text-danger mb-3">Sondage non disponible</h2>
                <p className="text-muted fs-5 mb-4">{message}</p>
                <Link href="/" className="btn btn-outline-secondary">
                    Retour a l accueil
                </Link>
            </div>
        </div>
    );
}