<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('server_id')->constrained()->onDelete('cascade');
            $table->enum('level', ['DEBUG', 'INFO', 'WARNING', 'ERROR', 'CRITICAL']);
            $table->string('classification')->default('Informational');
            $table->enum('severity', ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])->default('LOW');
            $table->text('message');
            $table->string('source')->nullable();       // e.g. "payment-module"
            $table->string('ip_address')->nullable();
            $table->json('meta')->nullable();            // extra context data
            $table->boolean('is_duplicate')->default(false);
            $table->unsignedBigInteger('duplicate_of')->nullable(); // parent log id
            $table->unsignedInteger('occurrence_count')->default(1);
            $table->timestamps();

            $table->index(['server_id', 'level', 'classification', 'created_at']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('logs');
    }
};
