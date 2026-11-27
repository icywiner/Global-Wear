# Global-Wear

## Persistencia en Firebase

La aplicación usa Firebase Authentication para las cuentas y Cloud Firestore para los datos. Las consultas y escrituras de la aplicación pasan por los servicios de `src/services/firestore`.

`AppProvider` en `src/context/AppContext.tsx` centraliza la carga del catálogo desde Firestore. `AuthProvider` en `src/context/AuthContext.tsx` gestiona el estado de sesión y las operaciones de registro, inicio y cierre de sesión mediante Firebase Auth.

### Colecciones

| Colección | Documento | Contenido |
| --- | --- | --- |
| `profiles` | UID de Firebase Auth | Nombre, correo y rol del usuario. Se crea al registrarse/iniciar sesión. |
| `products` | ID del producto | Catálogo de productos. |
| `offers` | ID determinista de la oferta | Precio y disponibilidad por tienda, país y ciudad. |
| `countries` | Código del país | Países, monedas y ciudades. |
| `_meta` | `schema` | Versión y conteos del catálogo inicializado. |

Firestore crea las colecciones al escribir el primer documento. El migrador usa Firebase Admin SDK y requiere credenciales de servidor con permisos sobre el proyecto. Mantén el archivo de cuenta de servicio fuera del repositorio y configura la variable en PowerShell:

```powershell
$env:GOOGLE_APPLICATION_CREDENTIALS = "C:\ruta-segura\global-wear-admin.json"
```

Para inicializar `_meta`, `products`, `offers` y `countries` con los datos locales:

```powershell
npm run migrate:firestore
```

Para volver a sembrar el catálogo:

```powershell
npm run migrate:firestore:force
```

La migración incluye el catálogo verificado de Córdoba. Los perfiles se crean cuando cada usuario se registra o inicia sesión; no se siembran desde el migrador.

Configura las variables `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID` y `VITE_FIREBASE_APP_ID` en `.env` si no usas los valores por defecto del proyecto.

Las reglas e índices están en `firestore.rules` y `firestore.indexes.json` (desplegables con `firebase.json`). La migración con Admin SDK bypasea las reglas de cliente. Firebase Storage no se usa por ahora; las imágenes del catálogo vienen de las URLs del producto. El chat usa `VITE_CHAT_URL` (endpoint HTTP); su función fuente vive en `supabase/functions/chat` y no forma parte del stack de datos.
