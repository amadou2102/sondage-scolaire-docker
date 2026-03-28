<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('surveys', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained()->cascadeOnDelete();
            $table->foreignId('created_by')->constrained('users')->cascadeOnDelete();
            $table->string('title');
            $table->text('description')->nullable();
            $table->text('welcome_message')->nullable();
            $table->text('end_message')->nullable(); //->default('Merci pour votre participation !');
            $table->enum('status', [
                'draft',      // Brouillon
                'scheduled',  // Planifié
                'active',     // En cours
                'closed',     // Fermé
                'archived',   // Archivé
            ])->default('draft');
            $table->enum('template_type', [
                'custom',
                'satisfaction_cours',
                'evaluation_enseignant',
                'climat_scolaire',
                'satisfaction_parents',
                'orientation',
                'bilan_annuel',
            ])->default('custom');
            $table->boolean('is_anonymous')->default(true);
            $table->boolean('one_response_per_user')->default(true);
            $table->boolean('show_results_to_respondent')->default(false);
            $table->boolean('allow_response_edit')->default(false);
            $table->integer('max_responses')->nullable()->comment('Null = illimité');
            $table->integer('estimated_duration_minutes')->nullable();
            $table->timestamp('opens_at')->nullable();
            $table->timestamp('closes_at')->nullable();
            $table->string('cover_image_path')->nullable();
            $table->json('settings')->nullable()->comment('Paramètres avancés: randomisation, timer, etc.');
            $table->timestamps();
            $table->softDeletes();

            $table->index(['etablissement_id', 'status']);
            $table->index(['created_by', 'status']);
            $table->index('opens_at');
            $table->index('closes_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('surveys');
    }
};
