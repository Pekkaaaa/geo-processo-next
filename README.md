# Geo Processor UI (Next.js + React Leaflet)

Frontend en **Next.js (App Router)** para interactuar con el gateway (Nest) y el microservicio Python (FastAPI). Permite:
- Pegar coordenadas (líneas `lat,lng` o JSON)
- Enviar el payload a `/api/process` (proxy interno hacia el gateway)
- Mostrar **centroid** y **bounds** y visualizarlos en un **mapa** (Leaflet)

---

## Estructura

```
geo-processor-next/
├── app/
│   ├── api/
│   │   ├── health/route.ts        # proxy → GET {GATEWAY_URL}/health
│   │   └── process/route.ts       # proxy → POST {GATEWAY_URL}/process
│   ├── components/
│   │   └── MapView.tsx            # mapa Leaflet (Client Component)
│   ├── globals.css                # estilos básicos
│   ├── layout.tsx                 # layout raíz
│   └── page.tsx                   # UI principal (form + resultados + mapa)
├── .env.local.example
├── next.config.js
├── package.json
├── tsconfig.json
└── README.md
```

---

## Requisitos

- Node **20+**
- Gateway **Nest** escuchando en `http://localhost:3000` (o ajusta `.env.local`)
- Servicio **Python (FastAPI)** detrás del gateway en `http://localhost:8000`

---

## Variables de entorno

Crea `.env.local` a partir del ejemplo:

```bash
cp .env.rename .env.local
```

Valores:
```env
# URL del gateway (Nest). Usada por los API routes del Next como backend.
GATEWAY_URL=http://localhost:3000

# Opcional, visible en el cliente (solo para mostrar en la UI):
NEXT_PUBLIC_GATEWAY_URL=http://localhost:3000
```

> **Nota:** las llamadas reales desde el navegador van a `/api/*` (Next API routes), que **proxean** al gateway; así evitamos problemas de CORS.

---

## Instalación y ejecución

```bash
# Instalar dependencias
npm install

# Ejecutar en desarrollo
npm run dev
# → http://localhost:5173
```

> Si cambiaste el puerto del gateway, actualiza `GATEWAY_URL` y reinicia `npm run dev`.

---

## Uso de la UI

1. Abre `http://localhost:5173`.
2. En el textarea pega:
   - líneas en formato `lat,lng` (una por línea), **o**
   - JSON: `{ "points": [ { "lat": 1, "lng": 2 }, ... ] }`, **o**
   - solo el array: `[ { "lat": 1, "lng": 2 }, ... ]`
3. Presiona **Procesar**.
4. Verás:
   - **Centroid** (`lat`, `lng`)
   - **Bounds** (`north`, `south`, `east`, `west`)
   - Un **mapa** con rectángulo (bounds) y marcador (centroid).

---

## Endpoints (proxy internos)

Los API routes del Next reenvían hacia el gateway (`GATEWAY_URL`). Puedes probarlos con `curl`:

### `GET /api/health`
```bash
curl -s http://localhost:5173/api/health
# → { "success": True }
```

### `POST /api/process`
```bash
curl -s -X POST http://localhost:5173/api/process   -H "Content-Type: application/json"   -d '{"points":[{"lat":40.7128,"lng":-74.006},{"lat":34.0522,"lng":-118.2437},{"lat":41.8781,"lng":-87.6298}]}'

# Respuesta esperada (ejemplo):
# {
#   "centroid": { "lat": 38.21436666666667, "lng": -93.2929 },
#   "bounds": { "north": 41.8781, "south": 34.0522, "east": -74.006, "west": -118.2437 }
# }
```

---

## Dependencias clave

- `next`, `react`, `react-dom`
- `leaflet`, `react-leaflet`
- TypeScript: `typescript`, `@types/node`, `@types/react`, `@types/leaflet`

---
