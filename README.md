# Outfit Planner

Aplicación multiplataforma Expo / React Native para organizar prendas, outfits y planes diarios en iOS y Android.

## Ejecutar

```bash
npm install
npx expo start
```

También están disponibles `npm run android`, `npm run ios` y `npm run web`.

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
- Administración: creación de cuentas y generación de contraseña provisional.

## Siguiente paso para producción

La app ya funciona como prototipo local. Para producción se debe conectar un backend seguro (por ejemplo Supabase/Firebase o una API propia) para autenticar usuarios, guardar datos por cuenta, almacenar imágenes en la nube y aplicar permisos administrativos en servidor. La contraseña provisional también debe forzar cambio al primer acceso en ese backend.