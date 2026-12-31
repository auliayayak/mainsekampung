<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

// Kolom khusus layangan menjadi kolom yang berlaku untuk semua game.
return new class extends Migration
{
    public function up(): void
    {
        Schema::table('scores', function (Blueprint $table) {
            $table->renameColumn('cuts', 'hits');
            $table->renameColumn('caught', 'bonus');
        });
    }

    public function down(): void
    {
        Schema::table('scores', function (Blueprint $table) {
            $table->renameColumn('hits', 'cuts');
            $table->renameColumn('bonus', 'caught');
        });
    }
};
