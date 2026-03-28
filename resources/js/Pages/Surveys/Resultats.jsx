import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link } from '@inertiajs/react';
import { useEffect, useRef } from 'react';

function ChartBar({ data, question }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current || !data || data.length === 0) return;

        import('https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js').then(() => {
            const Chart = window.Chart;
            if (!Chart) return;

            const existing = Chart.getChart(canvasRef.current);
            if (existing) existing.destroy();

            new Chart(canvasRef.current, {
                type: 'bar',
                data: {
                    labels: data.map(d => d.label),
                    datasets: [{
                        label: 'Reponses',
                        data: data.map(d => d.count),
                        backgroundColor: [
                            '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
                            '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
                        ],
                        borderRadius: 6,
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
                }
            });
        });
    }, [data]);

    return <canvas ref={canvasRef} />;
}

function ChartPie({ data }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        if (!canvasRef.current || !data || data.length === 0) return;

        import('https://cdn.jsdelivr.net/npm/chart.js@4/dist/chart.umd.min.js').then(() => {
            const Chart = window.Chart;
            if (!Chart) return;

            const existing = Chart.getChart(canvasRef.current);
            if (existing) existing.destroy();

            new Chart(canvasRef.current, {
                type: 'doughnut',
                data: {
                    labels: data.map(d => d.label),
                    datasets: [{
                        data: data.map(d => d.count),
                        backgroundColor: [
                            '#3B82F6', '#10B981', '#F59E0B', '#EF4444',
                            '#8B5CF6', '#EC4899', '#14B8A6', '#F97316',
                        ],
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: { position: 'right' }
                    }
                }
            });
        });
    }, [data]);

    return <canvas ref={canvasRef} />;
}

function QuestionCard({ stat, index }) {
    const typeLabel = (type) => {
        const map = {
            single_choice: 'Choix unique', multiple_choice: 'Choix multiple',
            likert: 'Likert', rating: 'Note', nps: 'NPS',
            short_text: 'Texte court', long_text: 'Texte long',
            number: 'Nombre',
        };
        return map[type] ?? type;
    };

    const renderContent = () => {
        switch (stat.type) {

            case 'single_choice':
                return (
                    <div className="row">
                        <div className="col-md-6">
                            <ChartPie data={stat.data} />
                        </div>
                        <div className="col-md-6">
                            {stat.data.map((d, i) => (
                                <div key={i} className="mb-2">
                                    <div className="d-flex justify-content-between small mb-1">
                                        <span>{d.label}</span>
                                        <span className="fw-semibold">{d.count} ({d.percentage}%)</span>
                                    </div>
                                    <div className="progress" style={{height: '8px'}}>
                                        <div
                                            className="progress-bar bg-primary"
                                            style={{width: `${d.percentage}%`}}
                                        />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'multiple_choice':
                return (
                    <div>
                        <ChartBar data={stat.data} />
                        <div className="mt-3">
                            {stat.data.map((d, i) => (
                                <div key={i} className="d-flex justify-content-between small py-1 border-bottom">
                                    <span>{d.label}</span>
                                    <span className="fw-semibold">{d.count} reponses ({d.percentage}%)</span>
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'likert':
            case 'rating':
                return (
                    <div className="row align-items-center">
                        <div className="col-md-4 text-center">
                            <div className="display-4 fw-bold text-primary">{stat.average}</div>
                            <div className="text-muted small">Moyenne sur 5</div>
                            <div className="text-muted small mt-1">{stat.count} reponses</div>
                        </div>
                        <div className="col-md-8">
                            <ChartBar data={stat.data} />
                        </div>
                    </div>
                );

            case 'nps':
                const npsScore = () => {
                    if (!stat.data || stat.total === 0) return 0;
                    const promoters  = stat.data.filter(d => parseInt(d.label) >= 9).reduce((a, b) => a + b.count, 0);
                    const detractors = stat.data.filter(d => parseInt(d.label) <= 6).reduce((a, b) => a + b.count, 0);
                    return Math.round(((promoters - detractors) / stat.total) * 100);
                };
                const nps = npsScore();
                return (
                    <div className="row align-items-center">
                        <div className="col-md-4 text-center">
                            <div className={`display-4 fw-bold ${nps >= 50 ? 'text-success' : nps >= 0 ? 'text-warning' : 'text-danger'}`}>
                                {nps}
                            </div>
                            <div className="text-muted small">Score NPS</div>
                            <div className="text-muted small mt-1">{stat.count} reponses</div>
                        </div>
                        <div className="col-md-8">
                            <ChartBar data={stat.data} />
                        </div>
                    </div>
                );

            case 'short_text':
            case 'long_text':
                return (
                    <div>
                        <p className="text-muted small mb-2">{stat.count} reponse(s) recue(s)</p>
                        <div className="d-flex flex-column gap-2" style={{maxHeight: '200px', overflowY: 'auto'}}>
                            {stat.responses && stat.responses.map((r, i) => (
                                <div key={i} className="p-2 bg-light rounded small">
                                    {r}
                                </div>
                            ))}
                        </div>
                    </div>
                );

            case 'number':
                return (
                    <div className="row text-center">
                        <div className="col-4">
                            <div className="fs-3 fw-bold text-primary">{stat.average}</div>
                            <div className="text-muted small">Moyenne</div>
                        </div>
                        <div className="col-4">
                            <div className="fs-3 fw-bold text-success">{stat.min}</div>
                            <div className="text-muted small">Minimum</div>
                        </div>
                        <div className="col-4">
                            <div className="fs-3 fw-bold text-danger">{stat.max}</div>
                            <div className="text-muted small">Maximum</div>
                        </div>
                    </div>
                );

            default:
                return <p className="text-muted small">Pas de visualisation disponible.</p>;
        }
    };

    return (
        <div className="card border-0 shadow-sm mb-4">
            <div className="card-header bg-white border-bottom py-3 d-flex justify-content-between align-items-center">
                <div className="d-flex gap-2 align-items-center">
                    <span className="badge bg-primary">{index + 1}</span>
                    <span className="fw-semibold">{stat.label}</span>
                </div>
                <span className="badge bg-secondary">{typeLabel(stat.type)}</span>
            </div>
            <div className="card-body p-4">
                {renderContent()}
            </div>
        </div>
    );
}

export default function Resultats({ survey, totalSessions, stats }) {
    return (
        <AuthenticatedLayout
            header={
                <div className="d-flex align-items-center justify-content-between">
                    <h2 className="h5 mb-0 fw-semibold">Resultats — {survey.title}</h2>
                    <div className="d-flex gap-2">
                        <Link href={route('surveys.show', survey.id)} className="btn btn-outline-secondary btn-sm">
                            Voir le sondage
                        </Link>
                        <Link href={route('surveys.index')} className="btn btn-outline-primary btn-sm">
                            Mes sondages
                        </Link>
                    </div>
                </div>
            }
        >
            <Head title={`Resultatats — ${survey.title}`} />

            <div className="container py-4">

                {/* KPIs */}
                <div className="row g-3 mb-4">
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-primary">{totalSessions}</div>
                            <div className="text-muted small">Reponses totales</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-success">{stats.length}</div>
                            <div className="text-muted small">Questions</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className="fs-2 fw-bold text-info">
                                {survey.sections ? survey.sections.length : 0}
                            </div>
                            <div className="text-muted small">Sections</div>
                        </div>
                    </div>
                    <div className="col-md-3">
                        <div className="card border-0 shadow-sm text-center p-3">
                            <div className={`fs-2 fw-bold ${survey.status === 'active' ? 'text-success' : 'text-secondary'}`}>
                                {survey.status === 'active' ? 'Actif' : 'Ferme'}
                            </div>
                            <div className="text-muted small">Statut</div>
                        </div>
                    </div>
                </div>

                {/* Questions */}
                {totalSessions === 0 ? (
                    <div className="card border-0 shadow-sm">
                        <div className="card-body text-center py-5">
                            <div className="fs-1 mb-3">📊</div>
                            <h5 className="text-muted">Aucune reponse pour le moment</h5>
                            <p className="text-muted small">Partagez le lien du sondage pour commencer a collecter des reponses.</p>
                        </div>
                    </div>
                ) : (
                    stats.map((stat, i) => (
                        <QuestionCard key={stat.id} stat={stat} index={i} />
                    ))
                )}

            </div>
        </AuthenticatedLayout>
    );
}