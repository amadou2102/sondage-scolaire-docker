import React from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { Bar } from 'react-chartjs-2';
import {
    Chart as ChartJS,
    CategoryScale,
    LinearScale,
    BarElement,
    Title,
    Tooltip,
    Legend,
} from 'chart.js';

// Enregistrement des composants Chart.js
ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function Analyses({ auth, survey, stats, total_responses }) {
    return (
        <AuthenticatedLayout    
            user={auth.user}
            header={
                <div className="flex justify-between items-center">
                    <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                        Analyses — {survey.title}
                    </h2>
                    {/* BOUTON EXPORT PDF ICI */}
                    <a 
                        href={`/surveys/${survey.id}/export-pdf`} 
                        target="_blank"
                        className="inline-flex items-center px-4 py-2 bg-red-600 border border-transparent rounded-md font-semibold text-xs text-white uppercase tracking-widest hover:bg-red-500 transition ease-in-out duration-150"
                    >
                        Exporter en PDF
                    </a>
                </div>
            }
        >
            <Head title={`Analyses - ${survey.title}`} />

            <div className="py-12">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    {/* Carte du total */}
                    <div className="bg-white overflow-hidden shadow-sm sm:rounded-lg p-6 mb-6">
                        <p className="text-gray-600">Total des participations</p>
                        <h3 className="text-3xl font-bold text-blue-600">{total_responses}</h3>
                    </div>

                    {/* Grille des questions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {stats.map((item) => (
                            <div key={item.id} className="bg-white p-6 rounded-lg shadow border border-gray-100">
                                <h4 className="font-bold text-lg mb-4 text-gray-700">{item.question_text}</h4>
                                
                                {Object.keys(item.data).length > 0 ? (
                                    <Bar 
                                        data={{
                                            labels: Object.keys(item.data),
                                            datasets: [{
                                                label: 'Réponses',
                                                data: Object.values(item.data),
                                                backgroundColor: 'rgba(59, 130, 246, 0.5)',
                                                borderColor: 'rgb(59, 130, 246)',
                                                borderWidth: 1,
                                            }]
                                        }}
                                        options={{ responsive: true }}
                                    />
                                ) : (
                                    <p className="text-gray-400 italic text-sm text-center py-10">Aucune donnée pour cette question</p>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}