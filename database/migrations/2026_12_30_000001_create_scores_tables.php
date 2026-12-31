<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Satu baris tiap kali tantangan harian dimulai. Skor hanya diterima untuk baris yang belum dipakai.
        Schema::create('runs', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->string('game', 40);
            $table->date('period');
            $table->timestamp('started_at')->index();
            $table->timestamp('used_at')->nullable();
        });

        // Skor terbaik tiap pemain untuk tiap hari.
        Schema::create('scores', function (Blueprint $table) {
            $table->id();
            $table->string('game', 40);
            $table->date('period');
            $table->char('player', 64); // sha256 dari kode acak di browser pemain, bukan data pribadi
            $table->string('name', 14);
            $table->unsignedInteger('score');
            $table->unsignedSmallInteger('cuts');
            $table->unsignedSmallInteger('caught');
            $table->timestamps();
            $table->unique(['game', 'period', 'player']);
            $table->index(['game', 'period', 'score']);
            $table->index(['game', 'score']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('scores');
        Schema::dropIfExists('runs');
    }
};
