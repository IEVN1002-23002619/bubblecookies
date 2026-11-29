# BubbleCookies

Aplicación para la tienda BubbleCookies y su panel de administración. La interfaz usa Angular y el API usa Flask con MySQL.

## Requisitos

- Node.js compatible con Angular 22 y npm.
- Python 3.11 o posterior y MySQL 8.
- La base `bubblecookies_db` preparada localmente.

El respaldo local `bubblecookies_db.sql` contiene datos de operación y no se publica en este repositorio. Importa una copia propia de la base antes de iniciar el API.

## Preparación

1. Crea `flask/.env` a partir de `flask/.env.example` y configura el acceso MySQL local.
2. Instala las dependencias Python: `python -m pip install -r flask/requirements.txt`.
3. En la carpeta `angular`, ejecuta `npm install`.
4. Si tu base aún no tiene el método de pago, aplica `MIGRACION_METODO_PAGO.sql`. Después aplica una vez `MIGRACION_PEDIDOS_STOCK.sql` a `bubblecookies_db`. La segunda migración agrega un indicador a pedidos existentes para preservar el inventario actual y prevenir descuentos o reversiones duplicados.

## Desarrollo

- Frontend: desde `angular`, ejecuta `npm start`.
- Backend: desde `flask`, ejecuta `python -m flask --app app run --host 0.0.0.0 --port 5000`. En Windows, permite los puertos 4200 y 5000 en la red privada para abrir la tienda desde el teléfono conectado al mismo Wi-Fi.
- Tienda local: `http://localhost:4200/catalogo`.

## PWA

El proyecto incluye manifiesto, iconos BubbleCookies y Angular Service Worker. El frontend se publica automáticamente desde GitHub Actions en `https://ievn1002-23002619.github.io/bubblecookies/`. Para probar el modo instalable localmente, inicia Angular en modo producción desde `angular` con `npm run start:pwa`; después instala BubbleCookies desde el menú del navegador. En teléfono, ábrelo usando la dirección IP de la computadora conectada al mismo Wi-Fi para probar su diseño y funciones. Los service workers requieren HTTPS en una dirección pública; para que catálogo y compras funcionen desde internet, también publica el API y MySQL, y define `CORS_ORIGINS` en `flask/.env` con el dominio exacto del frontend. Cuando frontend y API estén en dominios distintos, define `window.BUBBLECOOKIES_API_URL` en `angular/public/api-config.js` antes de compilar.

La PWA conserva en caché el shell y los recursos estáticos. Las compras y el panel necesitan el API Flask y MySQL disponibles; el modo sin conexión no envía ni confirma pedidos.

Para preparar el API y MySQL de producción en Railway, consulta [DEPLOY_RAILWAY.md](DEPLOY_RAILWAY.md). La base local y sus credenciales se migran por separado; no se incluyen en este repositorio.

## Reglas de pedidos e inventario

- El catálogo acepta cualquier producto disponible en el catálogo sin filtrar por stock.
- Un pedido admite hasta 100 galletas en total; Flask valida el límite al editar el carrito y al registrar el pedido.
- Registrar el pedido del cliente no modifica el inventario de producto terminado.
- El administrador consulta los pedidos y, al cambiar uno a **Completado**, Flask descuenta sus piezas una sola vez dentro de una transacción. Si no hay piezas suficientes, el pedido no se completa.
- Cancelar pedidos sin descuento de inventario no modifica existencias; cancelar pedidos descontados revierte el movimiento.
- El formulario de producción guarda producto, lotes y observaciones en `localStorage` al editarse. El borrador persiste al cambiar de módulo y se limpia al registrar la producción.

## Datos locales

No publiques `flask/.env`, volcados de base ni imágenes de usuario. El `.gitignore` conserva esos datos en la copia local y excluye sus contenidos del repositorio.
