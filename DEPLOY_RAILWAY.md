# Publicar Flask y MySQL en Railway

El frontend ya está en GitHub Pages. Para que el login y los módulos que leen o escriben datos funcionen desde internet, este proyecto necesita un API Flask HTTPS y una base MySQL accesible por ese API.

## Crear los servicios

1. Crea un proyecto en Railway y agrega un servicio **MySQL**.
2. Agrega otro servicio desde el repositorio `IEVN1002-23002619/bubblecookies`. Railway detectará el `Dockerfile` de la raíz.
3. En el servicio Flask, configura estas variables:

```text
APP_ENV=production
FLASK_SECRET_KEY=<genera un valor aleatorio largo en Railway>
SESSION_COOKIE_SAMESITE=None
SESSION_COOKIE_SECURE=true
CORS_ORIGINS=https://ievn1002-23002619.github.io
MYSQL_HOST=${{MySQL.MYSQLHOST}}
MYSQL_PORT=${{MySQL.MYSQLPORT}}
MYSQL_USER=${{MySQL.MYSQLUSER}}
MYSQL_PASSWORD=${{MySQL.MYSQLPASSWORD}}
MYSQL_DATABASE=${{MySQL.MYSQLDATABASE}}
```

`MySQL` en las referencias debe coincidir con el nombre que Railway le asigne al servicio de base de datos. Define las variables desde el panel de Railway; nunca guardes los valores reales en GitHub.

4. En el servicio Flask, crea un dominio público HTTPS y configura el health check `/`.
5. Para las imágenes cargadas desde el panel, añade un volumen persistente al servicio Flask con punto de montaje `/app/uploads`.
6. En GitHub, abre **Settings → Secrets and variables → Actions → Variables** y crea `BUBBLECOOKIES_API_URL` con el dominio HTTPS del API y el sufijo `/api` (por ejemplo, `https://bubblecookies-api.up.railway.app/api`). Ejecuta de nuevo el workflow de Pages para que la PWA use el API.

## Migración de la base local

El archivo `bubblecookies_db.sql` contiene datos locales y está excluido del repositorio. No lo subas a GitHub. Para conservar clientes, pedidos, cuentas e inventario, impórtalo directamente a la base MySQL de Railway usando una conexión protegida y el dominio TCP temporal. Después aplica, en este orden, `MIGRACION_METODO_PAGO.sql` y `MIGRACION_PEDIDOS_STOCK.sql`; la copia local actual aún no contiene esas dos columnas. Desactiva el acceso TCP público de MySQL al terminar la importación y las migraciones.

Antes de exponer el API, cambia las contraseñas iniciales de administrador, cocina y marketing; las credenciales demo anteriores aparecen en el historial público del repositorio. El API de producción exige `FLASK_SECRET_KEY` y usa cookies `Secure`/`SameSite=None` para el login desde GitHub Pages.
