import { Head, Link } from '@inertiajs/react';

export default function Welcome({ canLogin, canRegister }) {
    return (
        <>
            <Head title="Bienvenue" />

            <div style={{minHeight:'100vh', background:'linear-gradient(135deg, #1D4ED8 0%, #1e3a8a 100%)'}}>

                {/* Navbar */}
                <nav className="navbar navbar-dark px-4 py-3">
                    <div className="container">
                        <span className="navbar-brand fw-bold fs-4">
                            📋 Sondage Scolaire
                        </span>
                        <div className="d-flex gap-2">
                            {canLogin && (
                                <Link href="/login" className="btn btn-outline-light btn-sm">
                                    Se connecter
                                </Link>
                            )}
                            {canRegister && (
                                <Link href="/register" className="btn btn-light btn-sm text-primary fw-semibold">
                                    S inscrire
                                </Link>
                            )}
                        </div>
                    </div>
                </nav>

                {/* Hero */}
                <div className="container py-5 text-white text-center">
                    <div className="row justify-content-center">
                        <div className="col-lg-8">
                            <div style={{fontSize:'80px'}} className="mb-3">📋</div>
                            <h1 className="display-4 fw-bold mb-3">
                                Application de Sondage Scolaire
                            </h1>
                            <p className="lead opacity-75 mb-4">
                                Creez, diffusez et analysez vos enquetes et sondages
                                pour votre etablissement scolaire en quelques clics.
                            </p>
                            <div className="d-flex gap-3 justify-content-center flex-wrap">
                                {canLogin && (
                                    <Link href="/login" className="btn btn-light btn-lg text-primary fw-semibold px-5">
                                        Commencer
                                    </Link>
                                )}
                                {canRegister && (
                                    <Link href="/register" className="btn btn-outline-light btn-lg px-5">
                                        Creer un compte
                                    </Link>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Features */}
                <div className="container py-5">
                    <div className="row g-4">
                        <div className="col-md-4">
                            <div className="card border-0 shadow h-100 text-center p-4">
                                <div style={{fontSize:'48px'}} className="mb-3">✏️</div>
                                <h5 className="fw-bold">Creez facilement</h5>
                                <p className="text-muted">
                                    Concevez vos sondages avec un editeur intuitif.
                                    Choix unique, Likert, NPS, texte libre et bien plus.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow h-100 text-center p-4">
                                <div style={{fontSize:'48px'}} className="mb-3">📡</div>
                                <h5 className="fw-bold">Diffusez en un clic</h5>
                                <p className="text-muted">
                                    Partagez via lien unique ou QR code.
                                    Les repondants n ont pas besoin de compte.
                                </p>
                            </div>
                        </div>
                        <div className="col-md-4">
                            <div className="card border-0 shadow h-100 text-center p-4">
                                <div style={{fontSize:'48px'}} className="mb-3">📊</div>
                                <h5 className="fw-bold">Analysez les resultats</h5>
                                <p className="text-muted">
                                    Visualisez les reponses en temps reel avec
                                    des graphiques interactifs et exportez en PDF.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Roles */}
                <div className="container pb-5">
                    <div className="card border-0 shadow-lg">
                        <div className="card-body p-5">
                            <h3 className="text-center fw-bold mb-4 text-primary">
                                Concu pour tous les acteurs de votre etablissement
                            </h3>
                            <div className="row g-3">
                                {[
                                    { icon: '👨‍💼', role: 'Directeur / Admin',    desc: 'Gere les utilisateurs, voit tous les sondages et les statistiques globales.' },
                                    { icon: '👩‍🏫', role: 'Enseignant',           desc: 'Cree ses propres sondages et les envoie a ses classes.' },
                                    { icon: '👨‍🎓', role: 'Eleve / Parent',       desc: 'Repond aux sondages via un lien sans avoir besoin de compte.' },
                                    { icon: '👁️',  role: 'Lecteur / Inspecteur', desc: 'Consulte les resultats sans pouvoir modifier quoi que ce soit.' },
                                ].map((item, i) => (
                                    <div key={i} className="col-md-6 col-lg-3">
                                        <div className="d-flex gap-3 align-items-start p-3 rounded bg-light">
                                            <div style={{fontSize:'32px'}}>{item.icon}</div>
                                            <div>
                                                <div className="fw-semibold">{item.role}</div>
                                                <div className="text-muted small">{item.desc}</div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer */}
                <div className="text-center text-white opacity-50 pb-4 small">
                    Application Sondage Scolaire — Laravel + React
                </div>

            </div>
        </>
    );
}