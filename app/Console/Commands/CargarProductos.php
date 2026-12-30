<?php

namespace App\Console\Commands;

use App\Services\OpenFoodFacts;
use Exception;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Str;

/**
 * Carga en la tabla alimentos los productos que se venden en España, de la descarga completa de
 * Open Food Facts. Se puede repetir para ponerlos al día: no se duplican ni cambian de id.
 */
class CargarProductos extends Command
{
    protected $signature = 'productos:cargar {archivo? : La descarga, si ya la tienes}';

    protected $description = 'Carga los productos de supermercado de Open Food Facts';

    // Cuántas filas se guardan en cada consulta
    private const TANDA = 1000;

    public function handle(OpenFoodFacts $openFoodFacts): int
    {
        $this->info('Se van a cargar en la base de datos de '.DB::connection()->getConfig('host'));

        // Se comprueba antes de descargar, para no esperar en balde
        try {
            if (! Schema::hasColumn('alimentos', 'busqueda')) {
                $this->error('A esa base de datos le faltan las últimas migraciones.');

                return self::FAILURE;
            }

            $archivo = $this->argument('archivo') ?? $this->descargar();
        } catch (Exception $error) {
            $this->newLine();
            $this->error('No se ha podido conectar o descargar: '.Str::limit($error->getMessage(), 200));

            return self::FAILURE;
        }

        // gzopen lee el archivo comprimido línea a línea: descomprimido ocupa unos 9 GB
        $descarga = gzopen($archivo, 'r');
        // La primera línea son los nombres de las columnas, separados por tabuladores
        $columnas = explode("\t", rtrim(gzgets($descarga), "\r\n"));

        if (! in_array('code', $columnas) || ! in_array('countries_tags', $columnas)) {
            $this->error('El archivo no tiene las columnas esperadas. Puede que Open Food Facts lo haya cambiado.');

            return self::FAILURE;
        }

        $leidos = $deEspana = $guardados = 0;
        $filas = [];

        while (($linea = gzgets($descarga)) !== false) {
            if (++$leidos % 50_000 === 0) {
                // El \r vuelve al principio de la línea: el contador se escribe encima del anterior
                $this->output->write("\r".number_format($leidos, 0, ',', '.').' productos leídos');
            }

            // Mirar primero el texto suelto es mucho más rápido que separar todas las líneas
            if (! str_contains($linea, 'en:spain')) {
                continue;
            }

            // mb_scrub arregla los caracteres rotos: PostgreSQL rechazaría la tanda entera
            $datos = explode("\t", str_replace("\0", '', mb_scrub(rtrim($linea, "\r\n"), 'UTF-8')));

            if (count($datos) !== count($columnas)) {
                continue;
            }

            // ['code' => '8410500001360', 'product_name' => 'Yogur natural', ...]
            $datos = array_combine($columnas, $datos);

            if (! in_array('en:spain', explode(',', $datos['countries_tags']))) {
                continue;
            }

            $deEspana++;
            $fila = $openFoodFacts->fila([
                ...$datos,
                'brands' => explode(',', $datos['brands'] ?? ''),
                'nutriments' => $datos,
            ]);

            if ($fila === null) {
                continue;
            }

            // Con el código como clave no puede haber dos iguales en la misma tanda
            $filas[$fila['id_api']] = $fila;

            if (count($filas) === self::TANDA) {
                $openFoodFacts->guardar(array_values($filas));
                $guardados += count($filas);
                $filas = [];
            }
        }

        if ($filas !== []) {
            $openFoodFacts->guardar(array_values($filas));
            $guardados += count($filas);
        }

        gzclose($descarga);

        $this->newLine();
        $this->table(['Leídos', 'De España', 'Guardados', 'Descartados'], [
            array_map(
                fn (int $numero) => number_format($numero, 0, ',', '.'),
                [$leidos, $deEspana, $guardados, $deEspana - $guardados],
            ),
        ]);

        return self::SUCCESS;
    }

    /**
     * Descarga el archivo en el contenedor, o usa el que ya esté si es de esta semana.
     */
    private function descargar(): string
    {
        $archivo = sys_get_temp_dir().'/open-food-facts.csv.gz';

        if (is_file($archivo) && filemtime($archivo) > now()->subWeek()->timestamp) {
            $this->info('Se usa la descarga que ya había.');

            return $archivo;
        }

        $this->info('Descargando los productos. Es casi 1 GB, así que tardará un rato.');

        $porcentaje = 0;

        // Se guarda con otro nombre hasta que está entera: si se corta, no parece una descarga buena
        Http::withUserAgent(config('services.open_food_facts.app'))
            ->timeout(0)
            ->sink("$archivo.parcial")
            // El & hace que la función cambie la variable de fuera, y no una copia
            ->withOptions(['progress' => function (int|float $total, int|float $bajado) use (&$porcentaje) {
                $nuevo = $total > 0 ? (int) ($bajado / $total * 100) : 0;

                if ($nuevo > $porcentaje) {
                    $porcentaje = $nuevo;
                    $this->output->write("\r$porcentaje %");
                }
            }])
            ->get(config('services.open_food_facts.descarga'))
            ->throw();

        rename("$archivo.parcial", $archivo);
        $this->newLine();

        return $archivo;
    }
}
