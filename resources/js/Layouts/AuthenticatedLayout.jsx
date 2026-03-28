import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';
import { useState } from 'react';
import Flash from '@/Components/Flash';

export default function AuthenticatedLayout({ header, children }) {
    const user = usePage().props.auth.user;
    const [mobileOpen, setMobileOpen]   = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);

    const canManage = ['admin', 'super_admin'].includes(user.role);

    const roleBadge = () => {
        const map = {
            super_admin: { label: 'Super Admin', cls: 'bg-danger' },
            admin:       { label: 'Admin',        cls: 'bg-warning text-dark' },
            creator:     { label: 'Enseignant',   cls: 'bg-primary' },
            reader:      { label: 'Lecteur',      cls: 'bg-info text-dark' },
            respondent:  { label: 'Eleve',        cls: 'bg-secondary' },
        };
        const r = map[user.role] ?? { label: user.role, cls: 'bg-secondary' };
        return <span className={`badge ${r.cls} ms-2`} style={{fontSize:'10px'}}>{r.label}</span>;
    };

    const initiale = user.prenom
        ? user.prenom[0].toUpperCase()
        : user.email[0].toUpperCase();

    return (
        <div style={{minHeight:'100vh', background:'#F8FAFC'}}>

            <nav className="navbar navbar-expand-lg bg-white border-bottom shadow-sm">
                <div className="container">

                    {/* Logo */}
                    <Link href="/" className="navbar-brand d-flex align-items-center gap-2">
                        <ApplicationLogo style={{height:'34px', width:'auto'}} />
                        <span className="fw-bold text-primary">Sondage Scolaire</span>
                    </Link>

                    {/* Burger mobile */}
                    <button
                        className="navbar-toggler border-0"
                        type="button"
                        onClick={() => setMobileOpen(prev => !prev)}
                    >
                        <span className="navbar-toggler-icon" />
                    </button>

                    {/* Liens + menu utilisateur */}
                    <div className={`navbar-collapse ${mobileOpen ? 'd-block' : 'd-none d-lg-flex'} justify-content-between align-items-center`}>

                        {/* Liens de navigation */}
                        <ul className="navbar-nav me-auto mb-2 mb-lg-0">
                            <li className="nav-item">
                                <Link href={route('dashboard')} className="nav-link text-muted">
                                    Tableau de bord
                                </Link>
                            </li>
                            <li className="nav-item">
                                <Link href={route('surveys.index')} className="nav-link text-muted">
                                    Sondages
                                </Link>
                            </li>
                            {canManage && (
                                <li className="nav-item">
                                    <Link href="/users" className="nav-link text-muted">
                                        Utilisateurs
                                    </Link>
                                </li>
                            )}
                        </ul>

                        {/* Menu utilisateur */}
                        <div className="position-relative">
                            <button
                                className="btn d-flex align-items-center gap-2 border-0 bg-transparent"
                                onClick={() => setDropdownOpen(prev => !prev)}
                            >
                                <div
                                    className="rounded-circle bg-primary text-white d-flex align-items-center justify-content-center fw-bold"
                                    style={{width:'34px', height:'34px', fontSize:'14px', flexShrink:0}}
                                >
                                    {initiale}
                                </div>
                                <span className="text-dark fw-medium d-none d-lg-inline">
                                    {user.prenom} {user.nom}
                                </span>
                                {roleBadge()}
                                <svg width="16" height="16" fill="currentColor" className="text-muted" viewBox="0 0 16 16">
                                    <path d="M7.247 11.14L2.451 5.658C1.885 5.013 2.345 4 3.204 4h9.592a1 1 0 0 1 .753 1.659l-4.796 5.48a1 1 0 0 1-1.506 0z"/>
                                </svg>
                            </button>

                            {/* Dropdown menu */}
                            {dropdownOpen && (
                                <div
                                    className="position-absolute end-0 bg-white border rounded shadow"
                                    style={{minWidth:'220px', zIndex:9999, top:'110%'}}
                                >
                                    <div className="px-3 py-2 border-bottom">
                                        <div className="fw-semibold small">{user.prenom} {user.nom}</div>
                                        <div className="text-muted" style={{fontSize:'12px'}}>{user.email}</div>
                                    </div>
                                    <Link
                                        href={route('profile.edit')}
                                        className="dropdown-item py-2"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        Mon profil
                                    </Link>
                                    {canManage && (
                                        <Link
                                            href="/users"
                                            className="dropdown-item py-2"
                                            onClick={() => setDropdownOpen(false)}
                                        >
                                            Gestion utilisateurs
                                        </Link>
                                    )}
                                    <hr className="my-1" />
                                    <Link
                                        href={route('logout')}
                                        method="post"
                                        as="button"
                                        className="dropdown-item py-2 text-danger w-100 text-start"
                                        onClick={() => setDropdownOpen(false)}
                                    >
                                        Deconnexion
                                    </Link>
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            </nav>

            {/* Messages flash */}
            <Flash />

            {/* Header de page */}
            {header && (
                <div className="bg-white border-bottom">
                    <div className="container py-3">
                        {header}
                    </div>
                </div>
            )}

            <main>
                {children}
            </main>

        </div>
    );
}