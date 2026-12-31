<?php

namespace Tests\Feature;

use App\Models\Score;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class LeaderboardTest extends TestCase
{
    use RefreshDatabase;

    private function start(): string
    {
        return $this->postJson('/api/ulur-tarik/mulai')->assertCreated()->json('run');
    }

    private function send(array $extra = [], int $after = 125)
    {
        $run = $extra['run'] ?? $this->start();
        $this->travel($after)->seconds();

        return $this->postJson('/api/ulur-tarik/skor', $extra + ['run' => $run, 'player' => str_repeat('a', 32), 'name' => 'Budi', 'score' => 900, 'hits' => 5, 'bonus' => 2]);
    }

    public function test_everyone_gets_the_same_seed_on_the_same_day(): void
    {
        $this->travelTo('2027-01-01 10:00:00');
        $a = $this->postJson('/api/ulur-tarik/mulai')->json();
        $b = $this->postJson('/api/ulur-tarik/mulai')->json();
        $this->assertSame($a['seed'], $b['seed']);
        $this->assertNotSame($a['run'], $b['run']);
        $this->travelTo('2027-01-02 10:00:00');
        $this->assertNotSame($a['seed'], $this->postJson('/api/ulur-tarik/mulai')->json('seed'));
    }

    public function test_a_score_is_ranked(): void
    {
        $this->travelTo('2027-01-01 10:00:00');
        $this->send()->assertOk()->assertJson(['rank' => 1, 'total' => 1, 'best' => 900]);
        $this->send(['player' => str_repeat('b', 32), 'name' => 'Sari', 'score' => 1200])->assertJson(['rank' => 1, 'total' => 2]);
        $this->getJson('/api/ulur-tarik/papan')->assertJsonPath('board.0.name', 'Sari')->assertJsonPath('board.1.name', 'Budi');
    }

    public function test_only_the_best_score_of_a_day_counts(): void
    {
        $this->travelTo('2027-01-01 10:00:00');
        $this->send(['score' => 1000]);
        $this->send(['score' => 400])->assertJson(['best' => 1000]);
        $this->send(['score' => 1500])->assertJson(['best' => 1500, 'total' => 1]);
        $this->assertSame(1, Score::count());
    }

    public function test_all_time_board_shows_each_player_once(): void
    {
        $this->travelTo('2027-01-01 10:00:00');
        $this->send(['score' => 2000]);
        $this->travelTo('2027-01-02 10:00:00');
        $this->send(['score' => 500]);
        $this->getJson('/api/ulur-tarik/papan')->assertJsonCount(1, 'board')->assertJsonPath('board.0.score', 500);
        $this->getJson('/api/ulur-tarik/papan?jenis=semua')->assertJsonCount(1, 'board')->assertJsonPath('board.0.score', 2000);
    }

    public function test_a_run_started_before_midnight_counts_for_that_day(): void
    {
        $this->travelTo('2027-01-01 23:59:00');
        $this->send()->assertOk();
        $this->assertStringStartsWith('2027-01-01', Score::first()->period);
    }

    public function test_a_run_works_only_once(): void
    {
        $run = $this->start();
        $this->send(['run' => $run])->assertOk();
        $this->send(['run' => $run])->assertStatus(409);
    }

    public function test_impossible_scores_are_refused(): void
    {
        $this->send([], 3)->assertStatus(422);
        $this->send(['score' => 999999])->assertStatus(422);
        $this->send(['bonus' => 6])->assertStatus(422);
        $this->send(['run' => '0195f000-0000-7000-8000-000000000000'])->assertStatus(409);
        $this->assertSame(0, Score::count());
    }

    public function test_names_are_checked(): void
    {
        foreach (['', 'A', 'NamaYangTerlaluPanjang', '<b>x</b>', 'b4ngs4t'] as $name) {
            $this->send(['name' => $name])->assertStatus(422)->assertJsonValidationErrors('name');
        }
        foreach (['kontol12', 'si shit', 'sh1t', 'an-jing'] as $name) {
            $this->send(['name' => $name])->assertStatus(422);
        }
        foreach (['Shita', 'Ashita', 'Pornomo'] as $i => $name) {
            $this->send(['name' => $name, 'player' => str_repeat((string) $i, 32), 'score' => 100])->assertOk();
        }
        $this->send(['name' => '  Siti   N. '])->assertOk()->assertJsonPath('board.0.name', 'Siti N.');
    }

    public function test_the_player_code_never_leaves_the_server(): void
    {
        $this->send();
        $body = $this->getJson('/api/ulur-tarik/papan')->getContent();
        $this->assertStringNotContainsString(hash('sha256', str_repeat('a', 32)), $body);
    }

    public function test_every_game_has_a_page_a_cover_and_its_own_board(): void
    {
        $this->travelTo('2027-01-01 10:00:00');
        foreach (config('games') as $slug => $game) {
            $this->get("/main/$slug")->assertOk()->assertSee($game['name']);
            $this->assertFileExists(public_path("img/$slug.jpg"));
            foreach (['hit', 'bonus', 'max_hits', 'seconds_per_hit'] as $key) {
                $this->assertArrayHasKey($key, $game['limits'], "$slug: $key");
            }
        }
        $this->send();
        $this->getJson('/api/congklak/papan')->assertJsonCount(0, 'board');
        $this->get('/')->assertOk()->assertSee('Budi');
    }

    public function test_a_run_belongs_to_one_game(): void
    {
        $run = $this->start();
        $this->travel(125)->seconds();
        $this->postJson('/api/congklak/skor', ['run' => $run, 'player' => str_repeat('a', 32), 'name' => 'Budi', 'score' => 50, 'hits' => 1, 'bonus' => 0])->assertStatus(409);
    }

    public function test_many_players_can_share_one_address(): void
    {
        $runs = [];
        foreach (['ulur-tarik', 'congklak', 'kelereng'] as $game) {
            for ($i = 0; $i < 30; $i++) {
                $runs[] = $this->postJson("/api/$game/mulai")->assertCreated()->json('run');
            }
        }
        for ($i = 0; $i < 160; $i++) {
            $last = $this->postJson('/api/ulur-tarik/mulai')->status();
        }
        $this->assertSame(429, $last);
        // Walau jatah mulai habis, skor permainan yang sudah berjalan tetap bisa dikirim.
        $this->travel(50)->seconds();
        $this->postJson('/api/ulur-tarik/skor', ['run' => $runs[0], 'player' => str_repeat('a', 32), 'name' => 'Budi', 'score' => 900, 'hits' => 5, 'bonus' => 2])->assertOk();
    }

    public function test_wrong_addresses_get_an_indonesian_page(): void
    {
        $this->get('/tidak-ada')->assertNotFound()->assertSee('Halaman ini tidak ada')->assertSee('Pilih game');
    }

    public function test_unknown_games_do_not_exist(): void
    {
        $this->postJson('/api/tidak-ada/mulai')->assertNotFound();
        $this->get('/main/tidak-ada')->assertNotFound();
    }
}
