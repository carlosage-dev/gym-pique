<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Third Party Services
    |--------------------------------------------------------------------------
    |
    | This file is for storing the credentials for third party services such
    | as Resend, Postmark, AWS, and more. This file provides the de facto
    | location for this type of information, allowing packages to have
    | a conventional file to locate the various service credentials.
    |
    */

    'postmark' => [
        'key' => env('POSTMARK_API_KEY'),
    ],

    'resend' => [
        'key' => env('RESEND_API_KEY'),
    ],

    'ses' => [
        'key' => env('AWS_ACCESS_KEY_ID'),
        'secret' => env('AWS_SECRET_ACCESS_KEY'),
        'region' => env('AWS_DEFAULT_REGION', 'us-east-1'),
    ],

    'slack' => [
        'notifications' => [
            'bot_user_oauth_token' => env('SLACK_BOT_USER_OAUTH_TOKEN'),
            'channel' => env('SLACK_BOT_USER_DEFAULT_CHANNEL'),
        ],
    ],

    // Base de datos abierta de productos de supermercado. Es gratis y no lleva clave
    'open_food_facts' => [
        'url' => env('OPEN_FOOD_FACTS_URL', 'https://search.openfoodfacts.org/search'),
        // Todos los productos, para el comando productos:cargar. Lo actualizan cada noche
        'descarga' => env('OPEN_FOOD_FACTS_DESCARGA', 'https://static.openfoodfacts.org/data/en.openfoodfacts.org.products.csv.gz'),
        // Piden que cada app diga quién es y cómo contactar
        'app' => 'TuPiqueFit/1.0 (https://github.com/carlosage-dev/gym-pique)',
    ],

    // Avisos en el móvil con la app cerrada. Sin clave no se mandan, y lo demás funciona igual
    'push' => [
        // Se crea con: php artisan push:clave
        'clave' => env('PUSH_CLAVE'),
        // A quién escribir si damos problemas. Tiene que ser una web o un email de verdad
        'contacto' => 'https://github.com/carlosage-dev/gym-pique',
    ],

];
