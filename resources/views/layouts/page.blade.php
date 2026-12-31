<!DOCTYPE html>
<html lang="id">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>@yield('title')</title>
<meta name="description" content="@yield('description')">
<meta name="theme-color" content="#1d2359">
<meta property="og:title" content="@yield('title')">
<meta property="og:description" content="@yield('description')">
<meta property="og:type" content="website">
<meta property="og:url" content="{{ url()->current() }}">
<meta property="og:image" content="@yield('image', asset('img/sampul.jpg'))">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="{{ asset('img/ikon.svg') }}" type="image/svg+xml">
<link rel="preload" href="{{ asset('fonts/chango.woff2') }}" as="font" type="font/woff2" crossorigin>
@php $v = fn (string $file) => asset($file).'?v='.filemtime(public_path($file)); @endphp
<link rel="stylesheet" href="{{ $v('css/site.css') }}">
@yield('head')
</head>
<body class="@yield('class')">
@yield('body')
</body>
</html>
