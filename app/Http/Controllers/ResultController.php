<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\ResponseSession;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ResultController extends Controller
{
    public function index(Survey $survey)
    {
        $survey->load('sections.questions.options');

        // Nombre total de sessions complétées
        $totalSessions = ResponseSession::where('survey_id', $survey->id)
            ->where('status', 'completed')
            ->count();

        // Construire les statistiques par question
        $stats = [];

        foreach ($survey->sections as $section) {
            foreach ($section->questions as $question) {

                $questionStats = [
                    'id'    => $question->id,
                    'label' => $question->label,
                    'type'  => $question->type,
                    'total' => $totalSessions,
                    'data'  => [],
                ];

                switch ($question->type) {

                    case 'single_choice':
                    case 'multiple_choice':
                        foreach ($question->options as $option) {
                            $count = Response::where('question_id', $question->id)
                                ->where('option_id', $option->id)
                                ->count();
                            $questionStats['data'][] = [
                                'label'      => $option->label,
                                'count'      => $count,
                                'percentage' => $totalSessions > 0
                                    ? round(($count / $totalSessions) * 100)
                                    : 0,
                            ];
                        }
                        break;

                    case 'likert':
                    case 'rating':
                    case 'nps':
                        $values = Response::where('question_id', $question->id)
                            ->whereNotNull('value')
                            ->pluck('value')
                            ->map(fn($v) => (float) $v);

                        $questionStats['average'] = $values->count() > 0
                            ? round($values->avg(), 1)
                            : 0;
                        $questionStats['count'] = $values->count();

                        // Distribution des valeurs
                        $max = $question->type === 'nps' ? 10 : 5;
                        for ($i = 1; $i <= $max; $i++) {
                            $count = $values->filter(fn($v) => $v == $i)->count();
                            $questionStats['data'][] = [
                                'label'      => (string) $i,
                                'count'      => $count,
                                'percentage' => $values->count() > 0
                                    ? round(($count / $values->count()) * 100)
                                    : 0,
                            ];
                        }
                        break;

                    case 'short_text':
                    case 'long_text':
                        $responses = Response::where('question_id', $question->id)
                            ->whereNotNull('value')
                            ->pluck('value')
                            ->take(20);
                        $questionStats['responses'] = $responses;
                        $questionStats['count']     = $responses->count();
                        break;

                    case 'number':
                        $values = Response::where('question_id', $question->id)
                            ->whereNotNull('value')
                            ->pluck('value')
                            ->map(fn($v) => (float) $v);

                        $questionStats['average'] = $values->count() > 0
                            ? round($values->avg(), 1)
                            : 0;
                        $questionStats['min']   = $values->min();
                        $questionStats['max']   = $values->max();
                        $questionStats['count'] = $values->count();
                        break;
                }

                $stats[] = $questionStats;
            }
        }

        return Inertia::render('Surveys/Resultats', [
            'survey'        => $survey,
            'totalSessions' => $totalSessions,
            'stats'         => $stats,
        ]);
    }
}