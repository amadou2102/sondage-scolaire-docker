<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use App\Models\SurveyDistribution;
use Barryvdh\DomPDF\Facade\Pdf;





class SurveyController extends Controller
{
    public function index()
    {
        $user = Auth::user();

        if (in_array($user->role, ['admin', 'super_admin'])) {
            // Voit tous les sondages de l'établissement
            $surveys = Survey::where('etablissement_id', $user->etablissement_id)
                ->latest()->get();
        } elseif ($user->role === 'creator') {
            // Voit uniquement ses propres sondages
            $surveys = Survey::where('created_by', $user->id)
                ->latest()->get();
        } else {
            // Respondent : voit les sondages actifs de son établissement
            $surveys = Survey::where('etablissement_id', $user->etablissement_id)
                ->where('status', 'active')
                ->latest()->get();
        }

        return Inertia::render('Surveys/Index', [
            'surveys' => $surveys
        ]);
    }

    public function create()
    {
        return Inertia::render('Surveys/Create');
    }

   public function store(Request $request)
    {
        $validated = $request->validate([
            'title'        => 'required|string|max:255',
            'description'  => 'nullable|string',
            'is_anonymous' => 'boolean',
            'opens_at'     => 'nullable|date',
            'closes_at'    => 'nullable|date|after:opens_at',
        ]);

        $validated['etablissement_id'] = Auth::user()->etablissement_id;
        $validated['created_by']       = Auth::id();
        $validated['status']           = 'draft';

        $survey = Survey::create($validated);

        // Générer automatiquement un lien de distribution
        SurveyDistribution::create([
            'survey_id' => $survey->id,
            'channel'   => 'link',
            'token'     => Str::random(32),
            'is_active' => true,
        ]);

        return redirect()->route('surveys.show', $survey)
            ->with('success', 'Sondage cree avec succes !');
    }

    public function show(Survey $survey)
    {
        $survey->load('sections.questions.options');
        
        $distribution = $survey->distributions()->first();

        return Inertia::render('Surveys/Show', [
            'survey'      => $survey,
            'token'       => $distribution ? $distribution->token : null,
        ]);
    }

    public function edit(Survey $survey)
    {
        $survey->load('sections.questions.options');

        return Inertia::render('Surveys/Edit', [
            'survey' => $survey
        ]);
    }

    public function update(Request $request, Survey $survey)
    {
        $validated = $request->validate([
            'title'       => 'required|string|max:255',
            'description' => 'nullable|string',
            'status'      => 'in:draft,scheduled,active,closed,archived',
            'is_anonymous'=> 'boolean',
            'opens_at'    => 'nullable|date',
            'closes_at'   => 'nullable|date',
        ]);

        $survey->update($validated);

        return redirect()->route('surveys.index')
            ->with('success', 'Sondage mis à jour !');
    }

    public function destroy(Survey $survey)
    {
        $survey->delete();

        return redirect()->route('surveys.index')
            ->with('success', 'Sondage supprimé.');
    }

   public function analyses(Survey $survey, Request $request)
    {
        // 1. Charger les relations en cascade (Sondage -> Sections -> Questions -> Réponses)
        $survey->load(['sections.questions.responses', 'responseSessions']);

        // IMPORTANT : On récupère toutes les questions de toutes les sections dans une seule liste
        $allQuestions = $survey->sections->flatMap->questions;

        // 2. Préparer les données pour les graphiques (On boucle sur $allQuestions, pas sur $survey->questions)
        $stats = $allQuestions->map(function ($question) {
            return [
                'id' => $question->id,
                'question_text' => $question->label, // J'ai mis 'label' car c'est le nom dans ton Model
                'type' => $question->type,
                // On groupe les réponses par leur valeur pour le graphique
                'data' => $question->responses->groupBy('value')->map->count(),
                // Calcul de la moyenne pour les questions de type note (rating)
                'average' => $question->type === 'rating' ? $question->responses->avg('value') : null,
            ];
        });

        // 3. Envoyer les données à la vue React
        // Vérifie bien que ton fichier est dans : resources/js/Pages/Surveys/Analyses.jsx
        return Inertia::render('Surveys/Analyses', [
            'survey' => $survey,
            'stats' => $stats,
            'total_responses' => $survey->responseSessions->count(),
        ]);
    }

   public function exportPDF(Survey $survey)
    {
        $survey->load(['sections.questions.responses']);
        $allQuestions = $survey->sections->flatMap->questions;

        // On construit le HTML manuellement pour éviter le Blade
        $html = '<h1 style="color: #2563eb;">Rapport : ' . $survey->title . '</h1>';
        $html .= '<p>Date : ' . now()->format('d/m/Y') . '</p>';
        $html .= '<p>Total de réponses : <strong>' . $survey->responseSessions()->count() . '</strong></p>';
        $html .= '<hr>';

        foreach ($allQuestions as $question) {
            $html .= '<h3>' . $question->label . '</h3>';
            $stats = $question->responses->groupBy('value')->map->count();
            
            $html .= '<ul>';
            foreach ($stats as $valeur => $nb) {
                $html .= "<li>$valeur : $nb réponses</li>";
            }
            $html .= '</ul>';
        }

        $pdf = Pdf::loadHTML($html);
        return $pdf->download('Rapport-' . $survey->id . '.pdf');
    }

  
}