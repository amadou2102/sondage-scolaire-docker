<?php

namespace App\Http\Controllers;

use App\Models\Question;
use App\Models\SurveySection;
use Illuminate\Http\Request;

class QuestionController extends Controller
{
    public function store(Request $request, SurveySection $section)
    {
        $request->validate([
            'label'       => 'required|string',
            'type'        => 'required|string',
            'is_required' => 'boolean',
        ]);

        $order = $section->questions()->count() + 1;

        $question = $section->questions()->create([
            'label'       => $request->label,
            'type'        => $request->type,
            'is_required' => $request->is_required ?? false,
            'order'       => $order,
        ]);

        // Ajouter les options si choix multiple ou unique
        if ($request->has('options') && is_array($request->options)) {
            foreach ($request->options as $i => $opt) {
                if (!empty($opt)) {
                    $question->options()->create([
                        'label' => $opt,
                        'order' => $i + 1,
                    ]);
                }
            }
        }

        return back()->with('success', 'Question ajoutee !');
    }

    public function update(Request $request, Question $question)
    {
        $request->validate([
            'label'       => 'required|string',
            'type'        => 'required|string',
            'is_required' => 'boolean',
        ]);

        $question->update([
            'label'       => $request->label,
            'type'        => $request->type,
            'is_required' => $request->is_required ?? false,
        ]);

        return back()->with('success', 'Question mise a jour !');
    }

    public function destroy(Question $question)
    {
        $question->delete();
        return back()->with('success', 'Question supprimee !');
    }
}