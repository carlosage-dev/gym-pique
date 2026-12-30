<?php

namespace App\Services;

use App\Models\Alimento;
use Illuminate\Http\Client\HttpClientException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * Productos de supermercado de Open Food Facts (https://world.openfoodfacts.org).
 * Lo rellena la gente, así que se descartan los que no tienen los datos completos o no cuadran.
 */
class OpenFoodFacts
{
    private const MAXIMO = 40;

    // Nuestra columna => [cómo se llama allí, por cuánto se multiplica].
    // Allí va todo en gramos: ×1.000 son miligramos y ×1.000.000, microgramos
    private const VALORES = [
        'proteinas' => ['proteins', 1],
        'hidratos' => ['carbohydrates', 1],
        'grasas' => ['fat', 1],
        'saturadas' => ['saturated-fat', 1],
        'azucares' => ['sugars', 1],
        'fibra' => ['fiber', 1],
        'sal' => ['salt', 1],
        'potasio' => ['potassium', 1_000],
        'calcio' => ['calcium', 1_000],
        'hierro' => ['iron', 1_000],
        'magnesio' => ['magnesium', 1_000],
        'zinc' => ['zinc', 1_000],
        'vitamina_c' => ['vitamin-c', 1_000],
        'vitamina_d' => ['vitamin-d', 1_000_000],
        'vitamina_b12' => ['vitamin-b12', 1_000_000],
    ];

    /**
     * Devuelve las filas preparadas para la tabla alimentos, primero los productos más consultados.
     *
     * @param  string  $texto  ya normalizado, solo con letras, números y espacios
     *
     * @throws HttpClientException si Open Food Facts no responde o da error
     */
    public function buscar(string $texto): array
    {
        $productos = Http::withUserAgent(config('services.open_food_facts.app'))
            ->timeout(8)
            ->get(config('services.open_food_facts.url'), [
                'q' => $this->consulta($texto),
                'langs' => 'es',
                'sort_by' => '-unique_scans_n',
                'page_size' => self::MAXIMO,
                'fields' => 'code,product_name,brands,quantity,unique_scans_n,nutriments',
            ])
            ->throw()
            ->json('hits');

        if (! is_array($productos)) {
            throw new HttpClientException('Open Food Facts ha respondido algo que no es una lista de productos.');
        }

        return collect($productos)
            ->map(fn (array $producto) => $this->fila($producto))
            // Sin argumentos, filter() quita los null
            ->filter()
            ->unique('id_api')
            ->values()
            ->all();
    }

    /**
     * Añade los productos nuevos y pone al día los que ya estaban.
     */
    public function guardar(array $filas): void
    {
        Alimento::upsert(
            $filas,
            ['origen', 'id_api'],
            ['nombre', 'marca', 'cantidad', 'consultas', 'busqueda', ...Alimento::VALORES],
        );
    }

    /**
     * Convierte un producto suyo en una fila de alimentos, o en null si no sirve.
     */
    public function fila(array $producto): ?array
    {
        // El nombre puede llegar como texto o por idiomas: ['main' => '...', 'es' => '...']
        $nombre = $producto['product_name'] ?? '';
        $nombre = is_array($nombre) ? ($nombre['es'] ?? $nombre['main'] ?? '') : $nombre;
        // Algunos llegan con código HTML: "&quot;Light&quot;" -> "Light" entre comillas
        $nombre = Str::squish(html_entity_decode($nombre));

        $nutrientes = $producto['nutriments'] ?? [];
        $valores = $this->valores($nutrientes);

        if ($nombre === '' || empty($producto['code']) || ! $this->cuadran($valores, $nutrientes)) {
            return null;
        }

        $marca = $this->marca($producto['brands'][0] ?? '');

        return [
            'origen' => 'open_food_facts',
            'id_api' => Str::limit($producto['code'], 40, ''),
            'nombre' => Str::limit($nombre, 150, ''),
            'marca' => $marca,
            'cantidad' => Str::limit(Str::squish($producto['quantity'] ?? ''), 40, '') ?: null,
            'consultas' => (int) ($producto['unique_scans_n'] ?? 0),
            'busqueda' => Str::limit(Alimento::normalizar("$nombre $marca"), 255, ''),
            ...$valores,
        ];
    }

    /**
     * Lo que se escribe en su buscador. La marca está en un campo aparte, así que la última
     * palabra se prueba también como marca: "pechuga pavo hacendado", "yogur danone"...
     */
    private function consulta(string $texto): string
    {
        if ($codigo = Alimento::codigoDeBarras($texto)) {
            return "code:\"$codigo\"";
        }

        $palabras = explode(' ', $texto);
        $ultima = array_pop($palabras);
        // Distingue mayúsculas, y cada marca está escrita de una forma
        $marca = "(brands:*{$ultima}* OR brands:*".Str::upper($ultima).'* OR brands:*'.Str::title($ultima).'*)';

        if ($palabras !== []) {
            $marca = '(('.implode(' ', $palabras).") AND $marca)";
        }

        return "(($texto) OR $marca) AND countries:\"en:spain\"";
    }

    /**
     * "xx:DANONE S.A." -> "Danone".
     */
    private function marca(string $marca): ?string
    {
        $marca = Str::squish(html_entity_decode(Str::after($marca, ':')));
        // Quita la forma de la empresa: S.A., S.A.U., SL...
        $marca = preg_replace('/[\s,]+S\.?\s?[AL]\.?(\s?U\.?)?$/i', '', $marca);

        return Str::limit(Str::title($marca), 80, '') ?: null;
    }

    private function valores(array $nutrientes): array
    {
        // Algunas etiquetas solo llevan los kilojulios: 1 kcal son 4,184 kJ
        $kilojulios = $this->numero($nutrientes['energy-kj_100g'] ?? null);
        $valores = [
            'kcal' => $this->numero($nutrientes['energy-kcal_100g'] ?? null)
                ?? ($kilojulios === null ? null : $kilojulios / 4.184),
        ];

        foreach (self::VALORES as $columna => [$nombre, $factor]) {
            $gramos = $this->numero($nutrientes["{$nombre}_100g"] ?? null);
            $valor = $gramos === null ? null : $gramos * $factor;

            // Un valor imposible (más de 100 g en 100 g, por ejemplo) es un error: como si no estuviera
            $valores[$columna] = $valor > ($factor === 1 ? 100 : 10_000) ? null : $valor;
        }

        return $valores;
    }

    private function numero(mixed $valor): ?float
    {
        return is_numeric($valor) && $valor >= 0 ? (float) $valor : null;
    }

    /**
     * ¿Están las kcal y los macros, y dicen lo mismo?
     */
    private function cuadran(array $valores, array $nutrientes): bool
    {
        ['kcal' => $kcal, 'proteinas' => $proteinas, 'hidratos' => $hidratos, 'grasas' => $grasas] = $valores;

        if ($kcal === null || $proteinas === null || $hidratos === null || $grasas === null) {
            return false;
        }

        // Lo que más kcal tiene es el aceite: unas 900
        if ($kcal > 910 || $proteinas + $hidratos + $grasas > 105) {
            return false;
        }

        // El alcohol y los polialcoholes (edulcorantes) tienen sus propias kcal: ahí no se puede echar la cuenta
        if ($this->numero($nutrientes['alcohol_100g'] ?? null) || $this->numero($nutrientes['polyols_100g'] ?? null)) {
            return true;
        }

        // Kcal por gramo: 4 de proteína, 4 de hidratos, 9 de grasa y 2 de fibra.
        // Se admite un 15 % de diferencia, o 10 kcal en lo que tiene muy pocas, por los redondeos
        $calculadas = 4 * $proteinas + 4 * $hidratos + 9 * $grasas + 2 * ($valores['fibra'] ?? 0);

        return abs($kcal - $calculadas) <= max(10, 0.15 * $kcal);
    }
}
