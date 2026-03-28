<?php

namespace App\Http\Controllers;

use App\Mail\SondageInvitation;
use App\Models\Survey;
use App\Models\SurveyDistribution;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;


class MailController extends Controller
{
    public function send(Request $request, Survey $survey)
    {
        $request->validate([
            'emails'   => 'required|string',
            'message'  => 'nullable|string',
        ]);

        $distribution = $survey->distributions()->first();

        if (!$distribution) {
            return back()->with('error', 'Aucun lien de distribution trouve pour ce sondage.');
        }

        // Séparer les emails par virgule ou saut de ligne
        $emails = collect(preg_split('/[\s,;]+/', $request->emails))
            ->map(fn($e) => trim($e))
            ->filter(fn($e) => filter_var($e, FILTER_VALIDATE_EMAIL))
            ->unique()
            ->values();

        if ($emails->isEmpty()) {
            return back()->with('error', 'Aucune adresse email valide trouvee.');
        }

        $sent    = 0;
        $failed  = 0;

        foreach ($emails as $email) {
            try {
                Mail::to($email)->send(
                    new SondageInvitation($survey, $distribution->token)
                );
                $sent++;
            } catch (\Exception $e) {
                $failed++;
            }
        }

        $message = "$sent email(s) envoye(s) avec succes.";
        if ($failed > 0) {
            $message .= " $failed email(s) en echec.";
        }

        return back()->with('success', $message);
    }
}