# Outfit Planner

Aplicación multiplataforma Expo / React Native para organizar prendas, outfits y planes diarios en iOS y Android.

## Ejecutar

```bash
npm install
npx expo start
```

También están disponibles `npm run android`, `npm run ios` y `npm run web`.

## Probar Android e iOS

Para probar en un teléfono real instala **Expo Go** desde Google Play o App Store y ejecuta:

```bash
npm install
npx expo start
```

Escanea el código QR desde Expo Go. El teléfono y el equipo deben estar en la misma red Wi-Fi. Si la red bloquea la conexión, usa:

```bash
npx expo start --tunnel
```

Para Android también puedes abrir un emulador con Android Studio y ejecutar `npm run android`. Para el simulador de iOS se necesita macOS con Xcode y ejecutar `npm run ios`; en Windows, la alternativa práctica para probar iOS es un iPhone físico con Expo Go o un build remoto con Expo/EAS.

## Ejecutar con Docker

La imagen Docker construye la versión web de Expo y la sirve con Nginx:

```bash
docker compose up --build
```

Después abre `http://localhost:8080`.

También puedes construir y ejecutar manualmente:

```bash
docker build -t outfit-planner .
docker run --rm -p 8080:80 outfit-planner
```

El contenedor sirve la versión web. Los builds nativos de iOS y Android continúan ejecutándose con Expo/EAS desde el entorno correspondiente.

## Publicar la web

El repositorio incluye `vercel.json` y `render.yaml` con el build de Expo web (`npm run build:web`) y la carpeta publicada (`dist`). En Vercel importa el repositorio desde GitHub y conserva esos valores. En Render crea un **Static Site**, conecta el mismo repositorio y usa `main`; el blueprint `render.yaml` deja configurado el build automáticamente.

Neon es una base de datos PostgreSQL. El backend de esta versión está en `server/` y usa Neon para las cuentas. `DATABASE_URL`, `JWT_SECRET` y el secreto de Cloudinary solo deben existir en el backend; nunca los coloques en `App.tsx`, Vercel o una variable `EXPO_PUBLIC_*`.

## Configurar backend, Neon y administrador

1. Crea una base gratuita en [Neon](https://neon.tech), copia su `DATABASE_URL` y úsala únicamente en `server/.env`.
2. Ejecuta `cd server`, `npm install` y copia `.env.example` como `.env`.
3. Completa `DATABASE_URL`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `ADMIN_BOOTSTRAP_USERNAME` y `ADMIN_BOOTSTRAP_PASSWORD`. La contraseña del administrador debe tener al menos 12 caracteres.
4. Ejecuta `npm run bootstrap-admin`. Este comando crea la tabla y deja lista la cuenta administrativa; la contraseña nunca se guarda en texto plano ni se imprime.
5. Inicia la API con `npm start` y configura el frontend con `EXPO_PUBLIC_API_URL=http://localhost:10000`.

No hay cuentas demo ni registro público. Para crear usuarios usa la sección administrativa o el endpoint protegido del backend.

## Configurar Cloudinary

1. Crea una cuenta gratuita en [Cloudinary](https://cloudinary.com).
2. En el Dashboard copia `Cloud name`, `API Key` y `API Secret` a `server/.env`.
3. En Settings → Upload → Upload presets crea `outfitplanner_images`. Puede ser firmado; el backend firma las cargas y fija la carpeta por usuario.
4. Reinicia el backend. El frontend solicita una firma temporal y sube las imágenes directamente a Cloudinary. El API Secret nunca llega al navegador ni al teléfono.

Las imágenes de prendas se guardan en `outfitplanner/<id-del-usuario>`. La API también valida el propietario antes de permitir eliminar un recurso.

## Incluido en esta versión

- Login sin registro público; las credenciales se validan en el backend con JWT y contraseñas con hash bcrypt.
- Dashboard con los outfits asignados para hoy.
- Armario: nueva prenda, foto desde galería, búsqueda, categorías, etiquetas y edición.
- Outfits: nombre, descripción, etiqueta y selección de prendas.
- Calendario mensual: asignación de uno o más outfits por fecha y nota opcional.
- Perfil: nombre, usuario, contraseña, foto y tema claro/oscuro.
- Personalización visual: tema claro/oscuro y cuatro paletas de color (Terracota, Salvia, Ciruela y Océano), persistidas localmente.
- Fondo personalizado: el usuario puede subir una imagen, verla ajustada a pantalla completa con recorte proporcional y una capa de contraste para mantener legible el contenido; también puede cambiarla o quitarla.
- Armario visual: se puede quitar la imagen de una prenda sin borrar la prenda, y las tarjetas muestran las fotos con ajuste tipo catálogo.
- Maniquí / probador: nueva sección para seleccionar hasta tres prendas y construir una vista previa visual del look.
- Fondo de navegación: la barra inferior móvil y la barra lateral web pueden usar una imagen independiente con contraste automático.
- Probador mejorado: las prendas se pueden arrastrar, recolocar, quitar del maniquí y devolver a posiciones iniciales; el botón de quitar fondo usa una segmentación local por canvas para fondos uniformes en web.
- Administración: creación de cuentas y generación de contraseña provisional.
- Identidad visual: logo de hanger + estrella integrado en el login, encabezado, favicon, splash e ícono de Expo.
- Versión web: navegación lateral fija, encabezado de escritorio, menú activo y tarjeta de cuenta; en móvil se conserva la barra inferior.

## Pendiente para producción

El login, la cuenta administrativa, la firma de imágenes y el almacenamiento de imágenes ya están preparados. El CRUD de prendas, outfits y calendario todavía se conserva localmente en AsyncStorage; para multiusuario real debe migrarse a tablas de Neon y endpoints protegidos. También conviene forzar el cambio de contraseña provisional en el primer inicio de sesión.
