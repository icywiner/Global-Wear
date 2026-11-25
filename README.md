# Global-Wear

## Persistencia en Firebase

La aplicación usa Firebase Authentication para las cuentas y Cloud Firestore para los datos. Las consultas y escrituras de la aplicación pasan por los servicios de `src/services/firestore`; no se usa el cliente de Supabase.

`AppProvider` en `src/context/AppContext.tsx` centraliza la carga del catálogo desde Firestore. `AuthProvider` en `src/context/AuthContext.tsx` gestiona el estado de sesión y las operaciones de registro, inicio y cierre de sesión mediante Firebase Auth.

### Colecciones

| Colección | Documento | Contenido |
| --- | --- | --- |
| `profiles` | UID de Firebase Auth | Nombre, correo y rol del usuario. Se crea al registrarse/iniciar sesión. |
| `products` | ID del producto | Catálogo de productos. |
| `offers` | ID determinista de la oferta | Precio y disponibilidad por tienda, país y ciudad. |
| `countries` | Código del país | Países, monedas y ciudades. |
| `catalog_sync_errors` | ID automático | Errores de sincronización del catálogo. |
| `_meta` | `schema` | Versión y conteos del catálogo inicializado. |

Firestore crea las colecciones al escribir el primer documento. El migrador usa Firebase Admin SDK y requiere credenciales de servidor con permisos sobre el proyecto. Mantén el archivo de cuenta de servicio fuera del repositorio y configura la variable en PowerShell:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\ruta-segura\global-wear-admin.json"
```

Para inicializar `_meta`, `products`, `offers`, `countries` y `catalog_sync_errors` con los datos locales:

```powershell
npm run migrate:firestore
```

Para volver a sembrar el catálogo:

```powershell
npm run migrate:firestore:force
```

La migración incluye el catálogo verificado de Córdoba. Los perfiles se crean cuando cada usuario se registra o inicia sesión; no se siembran desde el migrador.

Configura las variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID` en `.env` si no usas los valores por defecto del proyecto.

Las reglas e índices están en `firestore.rules` y `firestore.indexes.json`. La migración con Admin SDK no requiere abrir escrituras públicas. El endpoint de chat, si está configurado mediante `VITE_CHAT_URL`, es un servicio HTTP externo y no una consulta de datos; el catálogo y los perfiles se leen/escriben en Firestore.
