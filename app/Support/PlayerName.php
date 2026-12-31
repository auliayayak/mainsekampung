<?php

namespace App\Support;

class PlayerName
{
    // Daftar pendek untuk kata yang jelas kasar. Sisanya dihapus lewat `php artisan skor:hapus`.
    // ANYWHERE ditolak walau disisipkan di tengah nama. WHOLE hanya ditolak sebagai kata utuh, karena juga ada di nama orang (Shita, Pornomo).
    private const ANYWHERE = ['anjing', 'bangsat', 'kontol', 'memek', 'ngentot', 'jembut', 'bajingan', 'fuck', 'bitch', 'nigger', 'nigga', 'hitler'];

    private const WHOLE = ['anjg', 'kntl', 'mmk', 'ngntt', 'pepek', 'shit', 'porn', 'porno'];

    public static function clean(string $name): string
    {
        return trim(preg_replace('/\s+/u', ' ', $name) ?? '');
    }

    public static function allowed(string $name): bool
    {
        $plain = strtr(mb_strtolower($name), ['0' => 'o', '1' => 'i', '3' => 'e', '4' => 'a', '5' => 's', '7' => 't']);
        $joined = preg_replace('/[^a-z]/', '', $plain) ?? '';

        foreach (self::ANYWHERE as $word) {
            if (str_contains($joined, $word)) {
                return false;
            }
        }

        $words = array_merge([$joined], preg_split('/[^a-z]+/', $plain) ?: [], preg_split('/[^a-z]+/', mb_strtolower($name)) ?: []);

        return array_intersect($words, self::WHOLE) === [];
    }
}
