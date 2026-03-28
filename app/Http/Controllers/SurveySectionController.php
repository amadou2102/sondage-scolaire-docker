<?php

namespace App\Http\Controllers;

use App\Models\SurveySection;
use App\Models\Survey;
use Illuminate\Http\Request;

class SurveySectionController extends Controller
{
    public function store(Request $request, Survey $survey)
    {
        $request->validate([
            'title' => 'nullable|string|max:255',
        ]);

        $order = $survey->sections()->count() + 1;

        $survey->sections()->create([
            'title' => $request->title ?? 'Section ' . $order,
            'order' => $order,
        ]);

        return back()->with('success', 'Section ajoutee !');
    }

    public function update(Request $request, SurveySection $section)
    {
        $request->validate([
            'title' => 'nullable|string|max:255',
        ]);

        $section->update(['title' => $request->title]);

        return back()->with('success', 'Section mise a jour !');
    }

    public function destroy(SurveySection $section)
    {
        $section->delete();
        return back()->with('success', 'Section supprimee !');
    }
}