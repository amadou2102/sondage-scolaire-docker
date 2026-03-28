<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // ---------- Distributions / Diffusions ----------
        Schema::create('survey_distributions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('survey_id')->constrained()->cascadeOnDelete();
            $table->foreignId('target_group_id')->nullable()->constrained('groups')->nullOnDelete();
            $table->enum('channel', [
                'link',     // Lien URL public
                'email',    // Envoi email
                'qrcode',   // QR Code affiché en classe
                'sms',      // SMS
                'ent',      // Via ENT intégré
            ])->default('link');
            $table->string('token', 64)->unique()->comment('Token unique pour accès au sondage');
            $table->timestamp('sent_at')->nullable();
            $table->integer('reminder_count')->default(0);
            $table->timestamp('last_reminder_at')->nullable();
            $table->boolean('is_active')->default(true);
            $table->timestamps();

            $table->index(['survey_id', 'channel']);
            $table->index('token');
        });

        // ---------- Sessions de réponse ----------
        Schema::create('response_sessions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('survey_id')->constrained()->cascadeOnDelete();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete()
                  ->comment('Null si sondage anonyme');
            $table->foreignId('distribution_id')->nullable()
                  ->constrained('survey_distributions')->nullOnDelete();
            $table->string('ip_address', 45)->nullable();
            $table->text('user_agent')->nullable();
            $table->enum('status', [
                'in_progress',  // En cours de saisie
                'completed',    // Soumis
                'abandoned',    // Abandonné (ouvert mais non soumis)
            ])->default('in_progress');
            $table->integer('completion_percentage')->default(0);
            $table->integer('time_spent_seconds')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();

            $table->index(['survey_id', 'status']);
            $table->index(['user_id', 'survey_id']);
            $table->index('distribution_id');
        });

        // ---------- Réponses individuelles ----------
        Schema::create('responses', function (Blueprint $table) {
            $table->id();
            $table->foreignId('session_id')->constrained('response_sessions')->cascadeOnDelete();
            $table->foreignId('question_id')->constrained()->cascadeOnDelete();
            $table->foreignId('option_id')->nullable()->constrained('question_options')->nullOnDelete()
                  ->comment('Pour les questions à choix');
            $table->text('value')->nullable()
                  ->comment('Valeur texte, numérique ou JSON (matrix, ranking)');
            $table->timestamps();

            $table->index(['session_id', 'question_id']);
            $table->index('question_id');
            $table->index('option_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('responses');
        Schema::dropIfExists('response_sessions');
        Schema::dropIfExists('survey_distributions');
    }
};
