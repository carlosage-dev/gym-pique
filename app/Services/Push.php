<?php

namespace App\Services;

use Illuminate\Http\Client\ConnectionException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use OpenSSLAsymmetricKey;

/**
 * Manda notificaciones a un móvil aunque tenga la app cerrada (protocolo Web Push).
 *
 * Nuestro servidor no puede hablar con el móvil directamente. Se lo pide a quien hace el navegador
 * (Google, Apple, Mozilla...), en una dirección distinta para cada móvil, que se llama endpoint.
 * El mensaje va vacío: solo despierta a public/sw.js, que ya sabe qué texto tiene que enseñar.
 * Así no pasa ningún dato por esas empresas.
 */
class Push
{
    // Solo se manda a estas direcciones. Sin esto, cualquiera podría hacer que
    // nuestro servidor mandara peticiones a la web que quisiera
    private const SERVICIOS = [
        'fcm.googleapis.com',
        '*.push.apple.com',
        '*.push.services.mozilla.com',
        '*.notify.windows.com',
    ];

    public static function esDeUnNavegador(string $endpoint): bool
    {
        $partes = parse_url($endpoint);

        return ($partes['scheme'] ?? '') === 'https' && Str::is(self::SERVICIOS, $partes['host'] ?? '');
    }

    /**
     * Una clave nueva, en una sola línea para poder pegarla en .env y en Render.
     */
    public static function crearClave(): string
    {
        $clave = openssl_pkey_new(['private_key_type' => OPENSSL_KEYTYPE_EC, 'curve_name' => 'prime256v1']);

        openssl_pkey_export($clave, $pem);

        // Se quitan los saltos de línea y los rótulos de BEGIN y END
        return preg_replace('/-----[A-Z ]+-----|\s/', '', $pem);
    }

    /**
     * La parte de la clave que se puede enseñar. El navegador la pide al apuntarse, y así
     * solo quien tenga la otra parte puede mandarle avisos. null = no hay clave, o está mal copiada.
     */
    public function clavePublica(): ?string
    {
        $clave = $this->clave();

        if (! $clave) {
            return null;
        }

        ['x' => $x, 'y' => $y] = openssl_pkey_get_details($clave)['ec'];

        // El 04 delante dice que van los dos números enteros, de 32 bytes cada uno
        return $this->base64url("\x04".$this->de32($x).$this->de32($y));
    }

    public function enviar(string $endpoint): void
    {
        $servicio = parse_url($endpoint, PHP_URL_HOST);

        try {
            $respuesta = Http::timeout(10)->withHeaders([
                'Authorization' => "vapid t={$this->carnet($servicio)}, k={$this->clavePublica()}",
                // Si el móvil no tiene conexión, lo guardan un minuto y lo tiran: más tarde ya no sirve
                'TTL' => 60,
                // Que despierte al móvil, aunque esté ahorrando batería
                'Urgency' => 'high',
            ])->send('POST', $endpoint);
        } catch (ConnectionException $error) {
            Log::warning("Aviso sin enviar: no se llega a {$servicio}", ['motivo' => $error->getMessage()]);

            return;
        }

        if ($respuesta->failed()) {
            Log::warning("Aviso rechazado por {$servicio}", [
                'estado' => $respuesta->status(),
                'motivo' => Str::limit($respuesta->body(), 300),
            ]);
        }
    }

    /**
     * Demuestra quién manda el aviso. Es un JWT: tres trozos separados por puntos,
     * que son qué tipo de firma lleva, qué dice y la firma.
     */
    private function carnet(string $servicio): string
    {
        $texto = collect([
            ['typ' => 'JWT', 'alg' => 'ES256'],
            [
                'aud' => "https://{$servicio}",
                'exp' => now()->addHour()->timestamp,
                'sub' => config('services.push.contacto'),
            ],
        ])->map(fn (array $trozo) => $this->base64url(json_encode($trozo, JSON_UNESCAPED_SLASHES)))->join('.');

        openssl_sign($texto, $firma, $this->clave(), OPENSSL_ALGO_SHA256);

        return $texto.'.'.$this->base64url($this->soloNumeros($firma));
    }

    /**
     * La firma son dos números. OpenSSL los da con una cabecera cada uno, que dice cuánto
     * ocupa; en un JWT van pegados y sin nada más.
     */
    private function soloNumeros(string $firma): string
    {
        $largo = ord($firma[3]);

        return $this->de32(substr($firma, 4, $largo)).$this->de32(substr($firma, 6 + $largo));
    }

    // Un número en 32 bytes justos: quita los ceros que sobren delante o pone los que falten
    private function de32(string $numero): string
    {
        return str_pad(ltrim($numero, "\0"), 32, "\0", STR_PAD_LEFT);
    }

    private function clave(): ?OpenSSLAsymmetricKey
    {
        $texto = config('services.push.clave');

        if (! $texto) {
            return null;
        }

        $texto = chunk_split($texto, 64, "\n");
        $clave = openssl_pkey_get_private("-----BEGIN PRIVATE KEY-----\n{$texto}-----END PRIVATE KEY-----\n");

        // Mal copiada no puede tirar la web entera: se queda sin avisos y lo dice en el registro
        if (! $clave) {
            Log::warning('PUSH_CLAVE no es válida. Crea otra con: php artisan push:clave');
        }

        return $clave ?: null;
    }

    // Base64 sin los caracteres que molestan en una dirección o una cabecera
    private function base64url(string $texto): string
    {
        return rtrim(strtr(base64_encode($texto), '+/', '-_'), '=');
    }
}
