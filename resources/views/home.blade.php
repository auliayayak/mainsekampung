@extends('layouts.page')
@php $v = fn (string $file) => asset($file).'?v='.filemtime(public_path($file)); @endphp
@section('title', 'Main Sekampung: game kampung, langsung main di browser')
@section('description', 'Layangan, petak umpet, ronda malam, panjat pinang, congklak, dan lainnya. '.count(config('games')).' game kampung gratis, tanpa akun, langsung di browser HP atau laptop.')
@section('head')
<link rel="stylesheet" href="{{ $v('css/home.css') }}">
@endsection
@section('body')
<section class="langit" id="langit">
  <canvas aria-label="Langit sore. Tahan untuk menerbangkan layangan."></canvas>
  <header class="atas">
    <a class="merek" href="{{ route('home') }}"><img src="{{ asset('img/ikon.svg') }}" alt="" width="46" height="46">Main Sekampung</a>
    <a class="ke-papan" href="#papan">Papan skor</a>
  </header>
  <div class="ajak">
    <h1>Main dulu, sebelum magrib.</h1>
    <p>{{ ['Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan', 'Sepuluh', 'Sebelas', 'Dua belas'][count($games) - 1] ?? count($games) }} game kampung, gratis, langsung di browser. Sambil memilih, tahan langitnya untuk menarik layangan merah muda.</p>
    <a class="tombol" href="#game">Pilih game</a>
  </div>
</section>

<main>
<section class="lapak" id="game">
  <div class="isi">
    <h2>Sore ini main apa?</h2>
    <ul class="rak">
      @foreach ($games as $slug => $game)
      @php $top = $boards[$slug]['hari']->first(); @endphp
      <li>
        <a href="{{ route('game', $slug) }}" data-game="{{ $slug }}">
          <img src="{{ $v("img/$slug.jpg") }}" alt="" width="1200" height="630" @if (! $loop->first) loading="lazy" @endif>
          <h3>{{ $game['name'] }}</h3>
          <p>{{ $game['tagline'] }}</p>
          <span class="info"><span class="jenis">{{ $game['kind'] }}</span>@if ($top)<span class="rekor">{{ $top['name'] }} memimpin hari ini, {{ number_format($top['score'], 0, ',', '.') }}</span>@endif</span>
        </a>
      </li>
      @endforeach
    </ul>
  </div>
</section>

<section class="skor" id="papan">
  <div class="isi">
    <div class="dua">
      <div class="kiri">
        <h2>Tantangan hari ini</h2>
        <p>Tiap game punya satu tantangan harian, sama persis untuk semua orang. Berganti tiap tengah malam WIB.</p>
        <div class="pilih-game" role="group" aria-label="Pilih papan skor">
          @foreach ($games as $slug => $game)
          <button type="button" data-papan="{{ $slug }}" aria-pressed="{{ $loop->first ? 'true' : 'false' }}">{{ $game['name'] }}</button>
          @endforeach
        </div>
      </div>
      <div>
        <div class="tab" role="tablist" aria-label="Rentang waktu">
          <button type="button" role="tab" id="tab-hari" aria-controls="hari" aria-selected="true">Hari ini</button>
          <button type="button" role="tab" id="tab-semua" aria-controls="semua" aria-selected="false" tabindex="-1">Sepanjang masa</button>
        </div>
        @foreach (['hari', 'semua'] as $id)
        <div id="{{ $id }}" role="tabpanel" aria-labelledby="tab-{{ $id }}" @if ($id !== 'hari') hidden @endif>
          @foreach ($games as $slug => $game)
          <div data-isi="{{ $slug }}" @if (! $loop->first) hidden @endif>
            @if ($boards[$slug][$id]->isEmpty())
            <p class="kosong">{{ $id === 'hari' ? 'Papan '.$game['name'].' masih kosong hari ini.' : 'Belum ada skor '.$game['name'].'.' }} Skor pertama bisa jadi milikmu.</p>
            @else
            <ol class="papan">
              @foreach ($boards[$slug][$id] as $row)
              <li><b>{{ $row['rank'] }}</b><span>{{ $row['name'] }}</span><strong>{{ number_format($row['score'], 0, ',', '.') }}</strong></li>
              @endforeach
            </ol>
            @endif
            <a class="tombol kuning" href="{{ route('game', $slug) }}?harian">Ikut tantangan {{ $game['name'] }}</a>
          </div>
          @endforeach
        </div>
        @endforeach
      </div>
    </div>
    <footer class="kaki"><p>Main Sekampung gratis, tanpa akun dan tanpa iklan. Di papan skor kami menyimpan nama panggilan dan skor yang kamu kirim, ditambah kode acak browser-mu dalam bentuk tersamar supaya namamu tidak muncul dua kali. Jam mulai tiap tantangan juga dicatat untuk memeriksa skor, lalu dihapus setelah dua hari. Bintang dan kemajuanmu hanya ada di browser ini.</p></footer>
  </div>
</section>
</main>
@foreach (['inti/alat.js', 'ulur-tarik/sim.js', 'inti/kampung.js', 'ulur-tarik/scene.js', 'js/home.js'] as $file)
<script src="{{ $v($file) }}"></script>
@endforeach
@endsection
