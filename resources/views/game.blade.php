@extends('layouts.page')
@php
$v = fn (string $file) => asset($file).'?v='.filemtime(public_path($file));
$lain = collect(config('games'))->map(fn ($g, $s) => ['slug' => $s, 'name' => $g['name'], 'url' => route('game', $s)])->values();
$i = $lain->search(fn ($g) => $g['slug'] === $slug);
$lain = $lain->slice($i + 1)->concat($lain->take($i))->values();
$icon = fn (string $path) => new \Illuminate\Support\HtmlString('<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'.$path.'</svg>');
@endphp
@section('title', $game['name'].': '.$game['kind'].' di Main Sekampung')
@section('description', $game['description'])
@section('image', asset("img/$slug.jpg"))
@section('class', 'main')
@section('head')
<link rel="stylesheet" href="{{ $v('inti/main.css') }}">
@endsection
@section('body')
<main id="game" data-slug="{{ $slug }}" data-api="{{ url('/api/'.$slug) }}" data-url="{{ route('game', $slug) }}" data-lain="{{ $lain->toJson() }}">
  <canvas id="langit" aria-label="Arena {{ $game['name'] }}"></canvas>

  <div id="hud" hidden>
    <div class="benang">
      <div id="nyawa" role="img" hidden></div>
      <div id="tegang" role="img" aria-label="Kekuatan" hidden><span></span><div class="batang"><i id="hp"></i></div></div>
      <div id="target" hidden></div>
    </div>
    <div class="hari" hidden><i id="matahari"></i></div>
    <output id="poin" aria-live="off">0</output>
  </div>
  <nav id="alat" aria-label="Pengaturan">
    <button type="button" id="tanya" aria-label="Cara main">{{ $icon('<path d="M8.500 9a3.600 3.600 0 1 1 5.300 3.200c-1.200.700-1.800 1.300-1.800 2.600M12 18.800v.100"/>') }}<span>Cara main</span></button>
    <button type="button" id="jeda" aria-label="Jeda" hidden>{{ $icon('<path d="M8 5v14M16 5v14"/>') }}</button>
    <button type="button" id="musik" aria-label="Musik" aria-pressed="true">{{ $icon('<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>') }}</button>
    <button type="button" id="suara" aria-label="Efek suara" aria-pressed="true">{{ $icon('<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500zM15.500 9a4.200 4.200 0 0 1 0 6M18.200 6.500a8 8 0 0 1 0 11"/>') }}</button>
  </nav>

  <p id="ajar" aria-live="polite" hidden><span></span><button type="button" id="lewati">Lewati latihan</button></p>
  <div id="kenalan" aria-live="polite" hidden><canvas width="180" height="180"></canvas><div><strong></strong><span></span></div></div>

  <div id="hitung" aria-hidden="true" hidden></div>

  <section id="menu">
    <a class="pulang" href="{{ route('home') }}#game">{{ $icon('<path d="M15 5l-7 7 7 7"/>') }}Main Sekampung</a>
    <h1 style="--huruf:{{ max(array_map('strlen', explode(' ', $game['name']))) }}">{{ $game['name'] }}</h1>
    <p class="ket">{{ $game['tagline'] }}</p>
    <button type="button" class="tombol utama" id="mulai">Mulai</button>
    <button type="button" class="tombol kuning" id="harian">Tantangan harian</button>
    <h2>Pilih hari</h2>
    <ol id="pilih"></ol>
    <p id="syarat"></p>
  </section>

  <section id="panel" role="dialog" aria-labelledby="judul" aria-describedby="kata" hidden>
    <h2 id="judul" tabindex="-1"></h2>
    <div id="bintang" role="img" hidden></div>
    <p id="kata"></p>
    <ul id="aturan" hidden></ul>
    <form id="kirim" hidden novalidate>
      <label for="nama">Nama di papan skor</label>
      <div><input id="nama" maxlength="14" autocomplete="nickname" autocapitalize="words" spellcheck="false" aria-describedby="salah"><button class="tombol">Kirim</button></div>
      <p id="salah" role="alert"></p>
    </form>
    <div id="hasil" hidden><p id="peringkat"></p><ol class="papan"></ol></div>
    <div class="aksi">
      <button type="button" class="tombol" id="lanjut"></button>
      <button type="button" class="tombol kuning" id="kedua" hidden></button>
      <button type="button" class="tombol kuning" id="bagikan" hidden>Bagikan</button>
      <button type="button" class="tombol kapur" id="kembali">Menu</button>
    </div>
    <p id="lain" hidden>Coba juga <a></a></p>
  </section>

  <section id="putar" role="dialog" aria-labelledby="putar-judul" hidden>
    {{ $icon('<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 17.800h2M2.500 14a10 10 0 0 0 2 5.200M21.500 10a10 10 0 0 0-2-5.200"/>') }}
    <h2 id="putar-judul" tabindex="-1">Putar HP tegak</h2>
    <p>{{ $game['name'] }} lebih besar dan lebih enak dimainkan dengan HP tegak.</p>
    <button type="button" class="tombol kapur" id="mendatar">Tetap mendatar</button>
  </section>
</main>
@foreach (['inti/alat.js', "$slug/sim.js", 'inti/kampung.js', "$slug/scene.js", 'inti/suara.js', 'inti/main.js', "$slug/game.js"] as $file)
<script src="{{ $v($file) }}"></script>
@endforeach
@endsection
