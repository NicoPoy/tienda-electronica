# Tienda de electrónica

Base de una tienda online con React, TypeScript, Vite y FastAPI. El catálogo comienza vacío. No se incluye ninguna base de datos ni contenido de ejemplo.

## Estructura

```text
front/                 Aplicación React
  src/domain/          Tipos y lógica del carrito
  src/services/        Cliente HTTP
  src/hooks/           Estado de catálogo y carrito
  src/components/      Interfaz reutilizable
back/                  API Python
  app.py               Punto de entrada ASGI
  store/domain.py      Validación de productos
  store/repository.py  Contrato y adaptadores de almacenamiento
  store/service.py     Casos de uso
  store/api.py         Rutas HTTP y configuración
  tests/               Pruebas de la API
```

## Desarrollo local

Requisitos recomendados: Node.js 22 y Python 3.11 o superior.

En una terminal, desde la raíz

```powershell
cd back
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements-dev.txt
.\.venv\Scripts\python.exe -m uvicorn app:app --reload --port 8000
```

En otra terminal, desde la raíz

```powershell
cd front
npm ci
npm run dev
```

Abrí [la tienda](http://localhost:5173). La documentación interactiva de la API está en [Swagger](http://localhost:8000/docs).

El botón de configuración abre la administración del catálogo. En desarrollo local se puede crear, editar y eliminar productos. Los datos se guardan en `back/data/catalog.json`, excluido de Git. El carrito se guarda en el navegador.

El acceso «Mis compras» consulta el historial ingresando un DNI de 7 u 8 números, con o sin puntos. Cualquier persona que conozca ese DNI puede ver las compras asociadas. El historial muestra referencia, fecha, productos, cantidades, precios y total. El DNI se envía en el cuerpo de una solicitud POST y la respuesta usa `Cache-Control: no-store`.

Desde administración se pueden registrar compras confirmadas para un DNI. Se guardan los nombres y precios del momento en `back/data/orders.json`, excluido de Git. Este registro es manual y no modifica el stock. La integración del checkout con WhatsApp queda pendiente. En Vercel el historial y el registro de compras devuelven 503 hasta conectar almacenamiento persistente.

El acceso administrativo de demostración usa usuario `admin` y contraseña `admin` en desarrollo local. El formulario verifica las credenciales contra la API y cada operación de escritura vuelve a validarlas con HTTP Basic. El acceso se mantiene en memoria mientras el panel está abierto y se elimina al cerrarlo o cerrar sesión. Para un entorno publicado se pueden configurar `ADMIN_USERNAME` y `ADMIN_PASSWORD`. El uso de `admin/admin` fuera de desarrollo requiere `DEMO_ADMIN_ENABLED=true`. Las conexiones publicadas deben usar HTTPS.

## Diseño adaptable

La interfaz sigue un enfoque mobile first. Al incorporar pantallas o componentes, verificá primero los tamaños de teléfono de 320, 360 y 390 px, después tabletas y escritorio. Los controles táctiles principales deben tener al menos 44 px, y el catálogo, los formularios y el carrito deben permitir su uso sin desplazamiento horizontal.

## Configuración

Las variables se leen del entorno del proceso. Los archivos `.env.example` documentan sus nombres.

| Variable | Uso |
| --- | --- |
| `VITE_API_URL` | URL base de la API, sin `/api`. Vacía en desarrollo para usar el proxy de Vite. |
| `CORS_ORIGINS` | Orígenes permitidos separados por comas. |
| `ADMIN_TOKEN` | Token requerido para modificar el catálogo cuando está configurado. |
| `ADMIN_USERNAME` | Usuario administrativo, por defecto admin. |
| `ADMIN_PASSWORD` | Contraseña administrativa. En desarrollo local se usa admin si está vacía. |
| `DEMO_ADMIN_ENABLED` | Permite admin/admin en entornos publicados al establecer true. |
| `APP_ENV` | Usar `production` fuera de desarrollo. Sin token, la edición queda bloqueada. |
| `CATALOG_FILE` | Ruta del archivo JSON local, opcional. |
| `ORDERS_FILE` | Ruta del archivo JSON local de pedidos, opcional. |

El token anterior sigue siendo compatible para integraciones de la API. El panel utiliza el acceso con usuario y contraseña.

## Vercel

Importá el mismo repositorio como dos proyectos de Vercel.

1. Frontend: Root Directory `front`, framework Vite. Configurá `VITE_API_URL` con la URL HTTPS del backend.
2. Backend: Root Directory `back`, framework FastAPI. Configurá `CORS_ORIGINS` con el origen HTTPS del frontend y `APP_ENV=production`.

**Almacenamiento pendiente.** Vercel ejecuta la API como función sin almacenamiento persistente local. Por eso el catálogo publicado comienza vacío y la edición devuelve 503 hasta incorporar un adaptador persistente. El adaptador JSON es exclusivamente local y no está diseñado para escrituras concurrentes entre procesos. Una vez elegida la base de datos, se puede implementar el contrato `ProductRepository` y conectarlo en `create_app`. Configurá también `ADMIN_TOKEN` antes de habilitar la edición en producción.

## Verificación

```powershell
cd front
npm test
npm run build
cd ../back
.\.venv\Scripts\python.exe -m pytest
```
