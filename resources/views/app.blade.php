<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>TuPiqueFit</title>
    <link rel="icon" href="/iconos/icono.svg" type="image/svg+xml">
    {{-- Con esto se puede instalar: nombre, icono y colores --}}
    <link rel="manifest" href="/manifest.json">
    <meta name="theme-color" content="#0b0b0c">
    {{-- Con esta clave el navegador se apunta para recibir avisos. Es la parte que se puede enseñar --}}
    @if ($clave = app(App\Services\Push::class)->clavePublica())
        <meta name="clave-push" content="{{ $clave }}">
    @endif
    {{-- El iPhone usa sus propias etiquetas --}}
    <link rel="apple-touch-icon" href="/iconos/icono-apple.png">
    <meta name="apple-mobile-web-app-title" content="TPFit">
    <meta name="apple-mobile-web-app-status-bar-style" content="black">
    @fonts
    @vite(['resources/css/app.css', 'resources/js/app.js'])
</head>
<body>
    <div id="app"></div>
</body>
</html>