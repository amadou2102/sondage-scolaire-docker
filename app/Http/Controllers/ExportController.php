<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\ResponseSession;
use Barryvdh\DomPDF\Facade\Pdf;

class ExportController extends Controller
{
    public function pdf(Survey $survey)
    {
        $survey->load('sections.questions.options');

        $totalSessions = ResponseSession::where('survey_id', $survey->id)
            ->where('status', 'completed')
            ->count();

        $stats = [];
        foreach ($survey->sections as $section) {
            foreach ($section->questions as $question) {
                $questionStats = [
                    'label' => $question->label,
                    'type'  => $question->type,
                    'data'  => [],
                ];

                if (in_array($question->type, ['single_choice', 'multiple_choice'])) {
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
                } elseif (in_array($question->type, ['likert', 'rating', 'nps', 'number'])) {
                    $values = Response::where('question_id', $question->id)
                        ->whereNotNull('value')
                        ->pluck('value')
                        ->map(fn($v) => (float) $v);
                    $questionStats['average'] = $values->count() > 0 ? round($values->avg(), 1) : 0;
                    $questionStats['count']   = $values->count();
                } elseif (in_array($question->type, ['short_text', 'long_text'])) {
                    $questionStats['responses'] = Response::where('question_id', $question->id)
                        ->whereNotNull('value')
                        ->pluck('value')
                        ->take(10)
                        ->toArray();
                }

                $stats[] = $questionStats;
            }
        }

        $pdf = Pdf::loadView('exports.survey-pdf', [
            'survey'        => $survey,
            'totalSessions' => $totalSessions,
            'stats'         => $stats,
            'date'          => now()->format('d/m/Y H:i'),
        ])->setPaper('a4');

        return $pdf->download("sondage-{$survey->id}-resultats.pdf");
    }
}