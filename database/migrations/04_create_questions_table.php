<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ---------- Sections du sondage ----------
        Schema::create('survey_sections', function (Blueprint $table) {
            $table->id();
            $table->foreignId('survey_id')->constrained()->cascadeOnDelete();
            $table->string('title')->nullable();
            $table->text('description')->nullable();
            $table->unsignedInteger('order')->default(0);
            $table->timestamps();

            $table->index(['survey_id', 'order']);
        });

        // ---------- Questions ----------
        Schema::create('questions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('section_id')->constrained('survey_sections')->cascadeOnDelete();
            $table->text('label')->comment('Texte de la question');
            $table->text('description')->nullable()->comment('Aide / consigne optionnelle');
            $table->enum('type', [
                'single_choice',     // Choix unique (radio)
                'multiple_choice',   // Choix multiple (checkbox)
                'likert',            // Échelle de Likert
                'rating',            // Note / étoiles (1-5)
                'nps',               // Net Promoter Score (0-10)
                'short_text',        // Texte court
                'long_text',         // Texte long
                'date',              // Saisie de date
                'number',            // Nombre
                'ranking',           // Classement par ordre
                'matrix',            // Tableau matriciel
                'file_upload',       // Upload fichier
                'info',              // Bloc d'information (pas de réponse)
            ]);
            $table->boolean('is_required')->default(false);
            $table->unsignedInteger('order')->default(0);
            $table->json('settings')->nullable()->comment(
                'Ex: {"min":1,"max":5,"labels":{"1":"Pas du tout","5":"Tout à fait"},"rows":[...]}'
            );
            $table->json('conditions')->nullable()->comment(
                'Logique conditionnelle: {"show_if":{"question_id":12,"operator":"eq","value":"oui"}}'
            );
            $table->timestamps();
            $table->softDeletes();

            $table->index(['section_id', 'order']);
        });

        // ---------- Options de réponse (pour choice / ranking / matrix) ----------
        Schema::create('question_options', function (Blueprint $table) {
            $table->id();
            $table->foreignId('question_id')->constrained()->cascadeOnDelete();
            $table->string('label');
            $table->string('value')->nullable()->comment('Valeur interne si différente du label');
            $table->unsignedInteger('order')->default(0);
            $table->boolean('is_other')->default(false)->comment('Option "Autre: ___"');
            $table->timestamps();

            $table->index(['question_id', 'order']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('question_options');
        Schema::dropIfExists('questions');
        Schema::dropIfExists('survey_sections');
    }
};
