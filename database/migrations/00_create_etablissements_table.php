<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('etablissements', function (Blueprint $table) {
            $table->id();
            $table->string('nom')->comment('Nom de l\'établissement');
            $table->string('code', 20)->unique()->comment('Code établissement (ex: LYCEE-DAKAR-001)');
            $table->enum('type', ['ecole_primaire', 'college', 'lycee', 'universite', 'autre']);
            $table->string('address')->nullable();
            $table->string('ville')->nullable();
            $table->string('pays', 3)->default('SN');
            $table->string('logo_path')->nullable();
            $table->string('primary_color', 7)->default('#3B82F6')->comment('Couleur hex');
            $table->string('secondary_color', 7)->default('#1E40AF')->nullable();
            $table->string('website')->nullable();
            $table->string('telephone', 20)->nullable();
            $table->boolean('is_active')->default(true);
            $table->json('settings')->nullable()->comment('Configuration ENT, SMTP, etc.');
            $table->timestamps();
            $table->softDeletes();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('etablissements');
    }
};
