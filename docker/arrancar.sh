#!/bin/sh
# Se ejecuta cada vez que arranca el contenedor de producción
set -e
cd /var/www/html

# Sin estos dos secretos la app no puede funcionar: mejor avisar claro y parar
if [ -z "$APP_KEY" ] || [ -z "$DB_URL" ]; then
    echo "ERROR: faltan APP_KEY o DB_URL en las variables de entorno" >&2
    exit 1
fi

# Render da la dirección pública en RENDER_EXTERNAL_URL
export APP_URL="${APP_URL:-${RENDER_EXTERNAL_URL:-http://localhost:$PORT}}"

# Crea las tablas que falten y pone al día el catálogo de ejercicios
# (no toca las cuentas ni los datos de los usuarios)
php artisan migrate --force --seed

# Guarda ya preparadas la configuración, las rutas y las vistas
php artisan optimize

# Apache trabaja con el usuario www-data, que necesita escribir aquí
chown -R www-data:www-data storage bootstrap/cache

# El que manda los avisos del descanso cuando les toca. En Render gratis no se puede tener aparte,
# así que va en segundo plano, al lado de Apache. El bucle lo vuelve a arrancar si se para
if [ -n "$PUSH_CLAVE" ]; then
    (
        while true; do
            su -s /bin/sh www-data -c '/usr/local/bin/php artisan queue:work database --sleep=1 --max-time=3600 --quiet' || true
            sleep 5
        done
    ) &
fi

exec apache2-foreground
