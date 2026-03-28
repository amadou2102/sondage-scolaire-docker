<?php

namespace App\Http\Controllers;

use App\Models\SurveyDistribution;
use App\Models\ResponseSession;
use App\Models\Response;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Illuminate\Support\Facades\Auth;

class PublicSurveyController extends Controller
{
    // Afficher le formulaire public
    public function show(string $token)
    {
        $distribution = SurveyDistribution::where('token', $token)
            ->where('is_active', true)
            ->firstOrFail();

        $survey = $distribution->survey;

        // Vérifier si le sondage est actif
        if ($survey->status !== 'active') {
            return Inertia::render('Survey/Ferme', [
                'message' => 'Ce sondage est ferme ou non disponible.'
            ]);
        }

        // Charger les sections et questions
        $survey->load('sections.questions.options');

        return Inertia::render('Survey/Repondre', [
            'survey'       => $survey,
            'token'        => $token,
            'distribution' => $distribution,
        ]);
    }

    // Enregistrer les réponses
    public function store(Request $request, string $token)
    {
        $distribution = SurveyDistribution::where('token', $token)
            ->where('is_active', true)
            ->firstOrFail();

        $survey = $distribution->survey;

        if ($survey->status !== 'active') {
            abort(403, 'Ce sondage est ferme.');
        }

        // Créer la session de réponse
        $session = ResponseSession::create([
            'survey_id'       => $survey->id,
            'user_id' => Auth::id() ?? null,
            'distribution_id' => $distribution->id,
            'ip_address'      => $request->ip(),
            'user_agent'      => $request->userAgent(),
            'status'          => 'completed',
            'completed_at'    => now(),
            'completion_percentage' => 100,
        ]);

        // Enregistrer chaque réponse
        foreach ($request->responses as $questionId => $value) {
            if (is_array($value)) {
                // Choix multiple — une réponse par option
                foreach ($value as $optionId) {
                    Response::create([
                        'session_id'  => $session->id,
                        'question_id' => $questionId,
                        'option_id'   => $optionId,
                    ]);
                }
            } else {
                Response::create([
                    'session_id'  => $session->id,
                    'question_id' => $questionId,
                    'option_id'   => is_numeric($value) ? $value : null,
                    'value'       => !is_numeric($value) ? $value : null,
                ]);
            }
        }

        return Inertia::render('Survey/Merci', [
            'message' => $survey->end_message ?? 'Merci pour votre participation !'
        ]);
    }
}