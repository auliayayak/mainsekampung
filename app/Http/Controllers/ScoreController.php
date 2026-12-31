<?php

namespace App\Http\Controllers;

use App\Models\Run;
use App\Models\Score;
use App\Support\Leaderboard;
use App\Support\PlayerName;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class ScoreController extends Controller
{
    /** Mulai tantangan harian: server mencatat jam mulai dan memberi bibit acak hari ini. */
    public function start(string $game): JsonResponse
    {
        Run::where('started_at', '<', now()->subDays(2))->delete();

        $period = Leaderboard::today();
        $run = Run::create(['game' => $game, 'period' => $period, 'started_at' => now()]);

        return response()->json(['run' => $run->id, 'period' => $period, 'seed' => Leaderboard::seed($game, $period)], 201);
    }

    public function store(Request $request, string $game): JsonResponse
    {
        $request->merge(['name' => PlayerName::clean((string) $request->input('name'))]);
        $data = $request->validate([
            'run' => ['required', 'uuid'],
            'player' => ['required', 'string', 'regex:/^[a-f0-9]{32}$/'],
            'name' => ['required', 'string', 'min:2', 'max:14', "regex:/^[\pL\pN][\pL\pN ._'-]*$/u", function ($attribute, $value, $fail) {
                if (! PlayerName::allowed($value)) {
                    $fail('Pilih nama lain, ya.');
                }
            }],
            'score' => ['required', 'integer', 'min:1'],
            'hits' => ['required', 'integer', 'min:0'],
            'bonus' => ['required', 'integer', 'min:0'],
        ], [
            'name.required' => 'Tulis nama dulu.',
            'name.min' => 'Nama paling sedikit 2 huruf.',
            'name.max' => 'Nama paling panjang 14 huruf.',
            'name.regex' => 'Nama hanya boleh berisi huruf, angka, spasi, titik, dan strip.',
        ]);

        $run = Run::where('game', $game)->find($data['run']);
        if (! $run || $run->used_at) {
            return $this->refuse('Skor ini sudah dikirim atau sudah terlalu lama. Main lagi untuk mengirim skor baru.', 409);
        }
        if (! $this->plausible($game, $data, $run->started_at->diffInSeconds(now()))) {
            return $this->refuse('Skor ini tidak cocok dengan lama permainannya.', 422);
        }

        $score = DB::transaction(function () use ($run, $game, $data) {
            // Hanya satu permintaan yang bisa memakai permainan ini, walau tombol ditekan dua kali.
            if (Run::whereKey($run->id)->whereNull('used_at')->update(['used_at' => now()]) !== 1) {
                return null;
            }

            $score = Score::firstOrNew(['game' => $game, 'period' => $run->period, 'player' => hash('sha256', $data['player'])]);
            $score->name = $data['name'];
            if (! $score->exists || $data['score'] > $score->score) {
                $score->fill(['score' => $data['score'], 'hits' => $data['hits'], 'bonus' => $data['bonus']]);
            }
            $score->save();

            return $score;
        });

        if (! $score) {
            return $this->refuse('Skor ini sudah dikirim.', 409);
        }

        return response()->json(Leaderboard::place($score) + ['best' => $score->score, 'board' => Leaderboard::top($game, $run->period, $score->player)]);
    }

    public function board(Request $request, string $game): JsonResponse
    {
        $period = $request->query('jenis') === 'semua' ? null : Leaderboard::today();

        return response()->json(['board' => Leaderboard::top($game, $period)]);
    }

    /** Menyaring skor asal-asalan. Ini bukan pengaman penuh: permainan tetap berjalan di browser pemain. */
    private function plausible(string $game, array $data, float $seconds): bool
    {
        $limit = config("games.$game.limits");

        return $data['hits'] <= min($limit['max_hits'], $seconds / $limit['seconds_per_hit'])
            && $data['bonus'] <= min($data['hits'], $limit['max_bonus'] ?? $data['hits'])
            && $data['score'] <= $data['hits'] * $limit['hit'] + $data['bonus'] * $limit['bonus'];
    }

    private function refuse(string $message, int $status): JsonResponse
    {
        return response()->json(['message' => $message], $status);
    }
}
