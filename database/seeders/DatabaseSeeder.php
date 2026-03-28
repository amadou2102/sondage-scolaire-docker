<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
// Correction ici : Etablissement (avec un e)
use App\Models\Etablissement;
use App\Models\User;
use App\Models\Group;
use App\Models\Survey;
use App\Models\SurveySection;
use App\Models\Question;
use App\Models\QuestionOption;
class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // ── Établissement démo ──────────────────────────────────────────────
        $school = Etablissement::firstOrCreate(
            ['code' => 'LGBD-DAKAR-001'],
            [
                'nom'           => 'Lycée Général Blaise Diagne',
                'type'          => 'lycee',
                'address'       => 'Avenue Blaise Diagne',
                'ville'         => 'Dakar',
                'pays'          => 'SN',
                'primary_color' => '#1D4ED8',
                'is_active'     => true,
            ]
        );

        // ── Utilisateurs ────────────────────────────────────────────────────
        $admin = User::firstOrCreate(
            ['email' => 'amadou@lgbd.sn'],
            [
                'etablissement_id'  => $school->id,
                'prenom'            => 'Amadou',
                'nom'               => 'Diallo',
                'password'          => Hash::make('password'),
                'role'              => 'admin',
                'email_verified_at' => now(),
            ]
        );

        $teacher = User::firstOrCreate(
            ['email' => 'f.diallo@lgbd.sn'],
            [
                'etablissement_id'  => $school->id,
                'prenom'            => 'Fatou',
                'nom'               => 'Diallo',
                'password'          => Hash::make('password'),
                'role'              => 'creator',
                'email_verified_at' => now(),
            ]
        );

        // Quelques élèves
        $students = collect(range(1, 10))->map(fn($i) => User::firstOrCreate(
            ['email' => "eleve$i@lgbd.sn"],
            [
                'etablissement_id'  => $school->id,
                'prenom'            => "Élève Demo $i",
                'nom'               => "User",
                'password'          => Hash::make('password'),
                'role'              => 'respondent',
                'email_verified_at' => now(),
            ]
        ));

        // ── Groupes ─────────────────────────────────────────────────────────
        $classe = Group::firstOrCreate(
            ['etablissement_id' => $school->id, 'name' => 'Terminale S1'],
            [
                'type'             => 'custom',
                'academic_year'    => 2025,
            ]
        );

        // Associer les élèves à la classe
        $students->each(fn($s) => $classe->users()->syncWithoutDetaching($s->id));

        // ── Sondage d'exemple ──────────────────────────────────────────────
        $survey = Survey::firstOrCreate(
            ['etablissement_id' => $school->id, 'title' => 'Évaluation des cours — 1er trimestre 2025'],
            [
                'created_by'       => $teacher->id,
                'description'      => 'Donnez votre avis sur les cours suivis ce trimestre.',
                'welcome_message'  => 'Bienvenue ! Ce sondage est anonyme et prend 5 minutes.',
                'end_message'      => 'Merci pour votre participation !',
                'status'           => 'active',
                'template_type'    => 'satisfaction_cours',
                'is_anonymous'     => true,
                'opens_at'         => now(),
                'closes_at'        => now()->addDays(14),
            ]
        );

        // Section 1 — Satisfaction générale
        $section1 = SurveySection::firstOrCreate(
            ['survey_id' => $survey->id, 'title' => 'Satisfaction générale'],
            [
                'description' => 'Questions sur votre expérience globale.',
                'order'       => 1,
            ]
        );

        $q1 = Question::firstOrCreate(
            ['section_id' => $section1->id, 'label' => 'Comment évaluez-vous globalement la qualité des cours ?'],
            [
                'type'        => 'likert',
                'is_required' => true,
                'order'       => 1,
                'settings'    => json_encode([
                    'min'    => 1,
                    'max'    => 5,
                    'labels' => ['1' => 'Très insuffisant', '5' => 'Excellent'],
                ]),
            ]
        );

        $q2 = Question::firstOrCreate(
            ['section_id' => $section1->id, 'label' => 'Recommanderiez-vous cet établissement à d\'autres élèves ?'],
            [
                'type'        => 'nps',
                'is_required' => true,
                'order'       => 2,
                'settings'    => json_encode(['min' => 0, 'max' => 10]),
            ]
        );

        // Section 2 — Matières
        $section2 = SurveySection::firstOrCreate(
            ['survey_id' => $survey->id, 'title' => 'Matières et enseignants'],
            [
                'order' => 2,
            ]
        );

        $q3 = Question::firstOrCreate(
            ['section_id' => $section2->id, 'label' => 'Quelles matières trouvez-vous les plus intéressantes ?'],
            [
                'type'        => 'multiple_choice',
                'is_required' => false,
                'order'       => 1,
            ]
        );

        foreach (['Mathématiques', 'Physique-Chimie', 'SVT', 'Français', 'Histoire-Géo', 'Philosophie', 'Anglais'] as $i => $matiere) {
            QuestionOption::firstOrCreate(
                ['question_id' => $q3->id, 'label' => $matiere],
                [
                    'order' => $i + 1,
                ]
            );
        }

        $q4 = Question::firstOrCreate(
            ['section_id' => $section2->id, 'label' => 'Avez-vous des suggestions ?'],
            [
                'type'        => 'long_text',
                'is_required' => false,
                'order'       => 2,
            ]
        );

        $this->command->info('✅ Base de données initialisée avec succès.');
    }
}