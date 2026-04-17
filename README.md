# HTTP Load Tester CLI

![Node.js](https://img.shields.io/badge/node-%3E%3D20-brightgreen) ![License](https://img.shields.io/badge/license-MIT-blue)

CLI para pruebas de carga HTTP con métricas de latencia p50/p95/p99, reporte HTML y modo por tiempo o por cantidad de peticiones. Útil para benchmarks antes de deploy.

## Instalación en 3 comandos

```bash
git clone https://github.com/Quesillo27/http-load-tester-cli
cd http-load-tester-cli
npm install
```

## Uso

```bash
# 100 peticiones, 10 workers concurrentes
node src/index.js https://api.ejemplo.com/health

# Modo duración: 30 segundos, 20 workers concurrentes
node src/index.js https://api.ejemplo.com/health -d 30 -c 20

# Con autenticación y body POST
node src/index.js https://api.ejemplo.com/data \
  -m POST \
  -H "Authorization:Bearer TOKEN" \
  -b '{"query":"test"}' \
  -c 5 -n 50
```

## Ejemplo

```bash
node src/index.js https://httpbin.org/get -c 10 -n 100

# Output:
# ════════════════════════════════════════════════════════════
#  RESULTADOS DEL LOAD TEST
# ════════════════════════════════════════════════════════════
#   URL:          https://httpbin.org/get
#   Concurrencia: 10 workers
#   Total req:    100
#   Exitosos:     100 (100%)
#   RPS:          42.5
#   LATENCIA (ms):
#     Min:    58ms
#     p50:    215ms
#     p95:    380ms
#     p99:    450ms
```

## API / Opciones disponibles

| Opción | Alias | Default | Descripción |
|--------|-------|---------|-------------|
| `<url>` | — | requerido | URL objetivo |
| `--method` | `-m` | `GET` | Método HTTP |
| `--concurrency` | `-c` | `10` | Workers concurrentes |
| `--requests` | `-n` | `100` | Total de peticiones (modo count) |
| `--duration` | `-d` | `0` | Duración en segundos (ignora -n) |
| `--timeout` | `-t` | `5000` | Timeout por petición en ms |
| `--header` | `-H` | — | Cabecera HTTP `clave:valor` (repetible) |
| `--body` | `-b` | — | Body de la petición |
| `--output` | `-o` | — | Guardar reporte HTML en archivo |
| `--json` | `-j` | false | Salida en JSON (para pipes/CI) |

## Métricas incluidas

- **RPS** — Peticiones por segundo
- **p50 / p95 / p99** — Percentiles de latencia
- **Min / Max / Mean / StdDev** — Estadísticas completas
- **Distribución de códigos HTTP** — Con barra visual
- **Lista de errores** — Primeros 10 errores de red

## Reporte HTML

```bash
node src/index.js https://mi-api.com/endpoint -o reporte.html
# → reporte.html con dashboard dark theme
```

## Variables de entorno

No se requieren variables de entorno.

## Uso con Docker

```bash
docker build -t loadtest .
docker run loadtest https://mi-api.com/health -c 20 -n 500
```

## Contribuir

PRs bienvenidos. Corre `npm test` antes de enviar.
