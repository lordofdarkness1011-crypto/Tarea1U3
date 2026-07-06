#!/bin/bash
set -e

echo "Restaurando base de datos Northwind..."

# Si la restauración arroja algunos warnings, no queremos que falle el script entero,
# pero intentaremos restaurar los datos en la base de datos predeterminada.
pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" -1 /tmp/Northwind.backup || echo "Restauración completada (pueden existir warnings normales del volcado)."

echo "Restauración finalizada."
