<?php

namespace App\Services;

use Illuminate\Http\Client\HttpClientException;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;

/**
 * Busca productos de supermercado en Open Food Facts (https://world.openfoodfacts.org).
 * Lo rellena la gente, así que se descartan los que no tienen los datos completos o no cuadran.
 */
class OpenFoodFacts
{
    private const MAXIMO = 20;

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
     * @throws HttpClientException si Open Food Facts no responde o da error
     */
    public function buscar(string $texto): array
    {
        // Solo letras, números y espacios: los demás signos significan algo para su buscador
        $texto = Str::squish(preg_replace('/[^\pL\pN]+/u', ' ', $texto));

        if ($texto === '') {
            return [];
        }

        $productos = Http::withUserAgent(config('services.open_food_facts.app'))
            ->timeout(8)
            ->get(config('services.open_food_facts.url'), [
                'q' => $this->consulta($texto),
                'langs' => 'es',
                'sort_by' => '-unique_scans_n',
                // Se piden de más, porque algunos se descartan
                'page_size' => self::MAXIMO * 2,
                'fields' => 'code,product_name,brands,nutriments',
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
            ->take(self::MAXIMO)
            ->values()
            ->all();
    }

    /**
     * Lo que se escribe en su buscador. La marca está en un campo aparte, así que la última
     * palabra se prueba también como marca: "pechuga pavo hacendado", "yogur danone"...
     */
    private function consulta(string $texto): string
    {
        // Un código de barras
        if (preg_match('/^\d{8,14}$/', $texto)) {
            return "code:\"$texto\"";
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

    private function fila(array $producto): ?array
    {
        // El nombre puede llegar como texto o por idiomas: ['main' => '...', 'es' => '...']
        $nombre = $producto['product_name'] ?? '';
        $nombre = trim(is_array($nombre) ? ($nombre['es'] ?? $nombre['main'] ?? '') : $nombre);

        $valores = $this->valores($producto['nutriments'] ?? []);

        if ($nombre === '' || empty($producto['code']) || ! $this->cuadran($valores)) {
            return null;
        }

        // ["xx:MERCADONA"] -> "Mercadona"
        $marca = Str::title(Str::after($producto['brands'][0] ?? '', ':'));

        return [
            'origen' => 'open_food_facts',
            'id_api' => Str::limit($producto['code'], 40, ''),
            'nombre' => Str::limit($nombre, 150, ''),
            'marca' => Str::limit($marca, 80, '') ?: null,
            ...$valores,
        ];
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
     * ¿Están las kcal y los macros, y tienen sentido juntos?
     */
    private function cuadran(array $valores): bool
    {
        ['kcal' => $kcal, 'proteinas' => $proteinas, 'hidratos' => $hidratos, 'grasas' => $grasas] = $valores;

        if ($kcal === null || $proteinas === null || $hidratos === null || $grasas === null) {
            return false;
        }

        // 1 g de proteína o de hidratos son 4 kcal y 1 g de grasa, 9.
        // El triple es que han puesto los kilojulios. Los 60 de margen son por el alcohol, que también tiene kcal
        $deLosMacros = 4 * $proteinas + 4 * $hidratos + 9 * $grasas;

        // Lo que más tiene es el aceite: unas 900
        return $kcal <= 910 && $kcal <= 3 * $deLosMacros + 60 && $proteinas + $hidratos + $grasas <= 105;
    }
}
