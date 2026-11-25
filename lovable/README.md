# Sincronización de imágenes del catálogo

`sync_catalog.ts` valida las imágenes de los productos y las sube a Firebase Storage. No escribe el catálogo de Firestore; los productos y ofertas se inicializan con `npm run migrate:firestore`.

## Variables de entorno

Configura `ADMIN_SYNC_TOKEN` para proteger el endpoint. La función también acepta la configuración de Firebase mediante `FIREBASE_WEB_API_KEY`, `FIREBASE_AUTH_DOMAIN`, `FIREBASE_PROJECT_ID`, `FIREBASE_STORAGE_BUCKET`, `FIREBASE_MESSAGING_SENDER_ID` y `FIREBASE_APP_ID`. Si no se proporcionan, usa los valores por defecto del proyecto.

`sync_catalog.ts` es una variante para un runtime compatible con Deno. Usa el SDK cliente de Firebase; su escritura depende de las reglas de Storage. No habilites escrituras públicas en producción; para una integración de servidor, usa Firebase Admin SDK con permisos limitados.

## Firestore

Los documentos de productos, ofertas, países, perfiles y errores de sincronización se manejan desde `src/services/firestore`. Consulta `../README.md` para inicializar las colecciones y revisar los archivos de reglas e índices.
