# EndoCheck App — versión 1.0

Aplicación móvil/PWA para analizar composiciones de cosmética, detergentes, higiene y productos del hogar.

## Qué incluye

- Escáner de código de barras con `@capacitor/barcode-scanner`.
  - En Android usa el escáner nativo y se configura con ML Kit.
  - En web usa la implementación web del plugin; la cámara solo funciona en HTTPS o localhost.
- Cámara nativa con `@capacitor/camera`.
- OCR local con Tesseract.js (español + inglés).
- Búsqueda de producto en Open Beauty Facts y Open Products Facts.
- Índice de composición EndoCheck 0–100, con explicación de cada descuento.
- Filtros:
  - disrupción endocrina
  - CMR / reprotoxicidad
  - alérgenos de fragancia
  - sensibilizantes
  - impacto ambiental
  - polímeros / posibles microplásticos
  - transparencia
- Historial local.
- PWA instalable.
- Estética móvil moderna.

## Importante sobre el índice

El índice es de cribado/composición. No es un diagnóstico, no mide “toxicidad” médica y no sustituye una evaluación de riesgo. La presencia de un ingrediente debe interpretarse junto con concentración, vía de exposición, tipo de producto y regulación aplicable.

## Probar en ordenador o móvil como web

Necesitas Node.js 20+.

```bash
npm install
npm run dev
```

Abre la URL que muestre Vite. Si pruebas desde otro móvil de la red, el navegador puede exigir HTTPS para abrir la cámara. En `localhost` sí se considera contexto seguro.

## Crear la app Android

Capacitor 8 requiere herramientas Android modernas. Instala Android Studio.

```bash
npm install
npm run build
npx cap add android
```

Después, el plugin oficial de código de barras requiere **minSdkVersion 26**.

Abre:

`android/variables.gradle`

y asegúrate de que contenga:

```gradle
ext {
    minSdkVersion = 26
}
```

Luego:

```bash
npx cap sync android
npx cap open android
```

En Android Studio puedes ejecutar la app en tu móvil por USB o generar un APK/AAB.

### Cada vez que cambies la app

```bash
npm run build
npx cap sync android
npx cap open android
```

## Por qué el escáner anterior podía fallar

El primer HTML dependía de APIs de cámara del navegador. Al abrir un HTML descargado como `file://`, el navegador puede bloquear `getUserMedia` o no implementar `BarcodeDetector`.

Esta versión usa `@capacitor/barcode-scanner`:
- Android: cámara/escáner nativo.
- Web/PWA: implementación web, pero debe servirse por HTTPS o localhost.

## Estructura

- `src/main.js` — interfaz, cámara, escáner, OCR, historial.
- `src/engine.js` — motor de coincidencias e índice.
- `src/data.js` — base de sustancias, categorías y fuentes.
- `src/styles.css` — diseño.
- `public/manifest.webmanifest` — instalación PWA.
- `public/sw.js` — service worker básico.
- `capacitor.config.json` — configuración nativa.

## Siguiente evolución recomendada

1. Mover la base de sustancias a una API/versionado remoto para actualizarla sin publicar una app nueva.
2. Crear una base propia de códigos de barras + productos.
3. Añadir revisión humana de sinónimos y falsos positivos.
4. Añadir OCR nativo ML Kit como segunda vía en Android.
5. Añadir favoritos y comparación entre dos productos.
6. Publicar política de privacidad y condiciones antes de Play Store.


## Obtener un APK sin compilarlo localmente

El proyecto incluye `.github/workflows/android-build.yml`.

Si subes la carpeta a un repositorio de GitHub, la acción:
1. instala dependencias,
2. crea el proyecto Android,
3. configura `minSdkVersion = 26`,
4. compila un APK debug,
5. lo deja como artefacto `EndoCheck-debug-apk`.

Para una publicación real en Google Play debe generarse posteriormente un **AAB de release firmado** y proteger las claves de firma.
