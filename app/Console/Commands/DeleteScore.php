<?php

namespace App\Console\Commands;

use App\Models\Score;
use Illuminate\Console\Command;

class DeleteScore extends Command
{
    protected $signature = 'skor:hapus {nama : Nama persis di papan skor}';

    protected $description = 'Hapus semua skor dengan nama tertentu dari papan skor';

    public function handle(): int
    {
        $scores = Score::where('name', $this->argument('nama'));
        $count = $scores->count();
        if ($count === 0) {
            $this->warn('Tidak ada skor dengan nama itu.');

            return self::FAILURE;
        }
        if (! $this->confirm("Hapus $count skor milik \"{$this->argument('nama')}\"?")) {
            return self::SUCCESS;
        }
        $scores->delete();
        $this->info("$count skor dihapus.");

        return self::SUCCESS;
    }
}
