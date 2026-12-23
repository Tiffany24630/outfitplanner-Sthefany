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

Neon es una base de datos PostgreSQL, no un hosting para este frontend. La versión actual guarda los datos localmente con AsyncStorage. Para conectar Neon de forma segura hace falta añadir una API/backend con autenticación y usar `DATABASE_URL` solo en ese servidor; nunca se debe poner la cadena de conexión de Neon en `App.tsx` ni en variables públicas del frontend.

## Cuentas demo

- Usuario: `demo` / `1234`
- Administración: `admin` / `admin123`

## Incluido en esta versión

- Login sin registro público y persistencia local con AsyncStorage.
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

## Siguiente paso para producción

La app ya funciona como prototipo local. Para producción se debe conectar un backend seguro (por ejemplo Supabase/Firebase o una API propia) para autenticar usuarios, guardar datos por cuenta, almacenar imágenes en la nube y aplicar permisos administrativos en servidor. La contraseña provisional también debe forzar cambio al primer acceso en ese backend.
