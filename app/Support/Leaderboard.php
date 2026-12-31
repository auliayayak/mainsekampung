<?php

namespace App\Support;

use App\Models\Score;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class Leaderboard
{
    public const SIZE = 10;

    /** Tanggal tantangan. Berganti tengah malam sesuai zona waktu aplikasi (WIB). */
    public static function today(): string
    {
        return now()->toDateString();
    }

    /** Bibit acak yang sama untuk semua pemain pada hari itu. */
    public static function seed(string $game, string $period): int
    {
        return crc32("$game|$period");
    }

    /** @return Collection<int, array{rank:int,name:string,score:int,me:bool}> */
    public static function top(string $game, ?string $period, ?string $player = null): Collection
    {
        return self::ranked($game, $period)->limit(self::SIZE)->get()->values()
            ->map(fn ($row, $i) => ['rank' => $i + 1, 'name' => $row->name, 'score' => (int) $row->score, 'me' => $player !== null && $row->player === $player]);
    }

    /** @return array{rank:int,total:int} */
    public static function place(Score $mine): array
    {
        $day = Score::where('game', $mine->game)->where('period', $mine->period);
        $ahead = (clone $day)->where(fn ($q) => $q->where('score', '>', $mine->score)
            ->orWhere(fn ($q) => $q->where('score', $mine->score)->where('id', '<', $mine->id)))->count();

        return ['rank' => $ahead + 1, 'total' => $day->count()];
    }

    private static function ranked(string $game, ?string $period)
    {
        if ($period !== null) {
            return Score::where('game', $game)->where('period', $period)->orderByDesc('score')->orderBy('id');
        }

        // Sepanjang masa: satu baris terbaik tiap pemain.
        $best = DB::table('scores')->where('game', $game)
            ->selectRaw('*, row_number() over (partition by player order by score desc, id) as nth');

        return DB::query()->fromSub($best, 'best')->where('nth', 1)->orderByDesc('score')->orderBy('id');
    }
}
