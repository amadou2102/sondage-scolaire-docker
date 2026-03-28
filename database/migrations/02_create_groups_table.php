<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('etablissement_id')->constrained()->cascadeOnDelete();
            $table->string('name');
            $table->text('description')->nullable();
            $table->enum('type', [
                'custom',        // Ex: "3ème A"
                'niveau',        // Ex: "Terminale"
                'filiere',       // Ex: "Scientifique"
                'parents',       // Association de parents
                'enseignants',   // Corps enseignant
                'personnels',    // Personnels administratifs
                'autre',        // Groupe personnalisé
            ])->default('custom');
            $table->integer('academic_year')->nullable()->comment('Ex: 2025 pour 2025-2026');
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            $table->softDeletes();

            $table->index(['etablissement_id', 'type']);
        });

        Schema::create('user_groups', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('group_id')->constrained()->cascadeOnDelete();
            $table->timestamps();

            $table->unique(['user_id', 'group_id']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('user_groups');
        Schema::dropIfExists('groups');
    }
};
