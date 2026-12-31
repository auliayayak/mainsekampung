@extends('layouts.page')
@section('title', 'Halaman tidak ada: Main Sekampung')
@section('description', 'Alamat ini tidak ada di Main Sekampung. Semua gamenya ada di halaman depan.')
@section('class', 'nyasar')
@section('body')
<main>
  <img src="{{ asset('img/ikon.svg') }}" alt="" width="120" height="120">
  <h1>Layangannya nyasar.</h1>
  <p>Halaman ini tidak ada. Mungkin alamatnya salah ketik, atau gamenya sudah pindah.</p>
  <a class="tombol" href="{{ route('home') }}#game">Pilih game</a>
</main>
@endsection
