# ÁUREA | Bienes Raíces

> Encontrá tu lugar.

Plataforma inmobiliaria premium de demostración para Tucumán (Yerba Buena, San Miguel de Tucumán, Tafí Viejo y San Javier).
**Proyecto demo desarrollado por GAP Programming** para portfolio. Las propiedades, precios y datos de contacto son ficticios.

## Comandos

Requiere Node 22.22 o superior.

```bash
npm install          # dependencias
npm run dev          # servidor de desarrollo (http://localhost:5173)
npm run build        # chequeo de tipos (tsc -b) + build de producción en dist/
npm run preview      # sirve el build en http://localhost:4173
npm test             # pruebas unitarias (Vitest)
npm run test:e2e     # pruebas end-to-end (Playwright, hace build y preview solo)
```

Las pruebas e2e usan el Chrome instalado en el sistema (`channel: 'chrome'`). Si no lo tenés, corré
`npx playwright install chromium` y ejecutá con `PW_CHANNEL=chromium npm run test:e2e`.

## Stack

React 19 · TypeScript (modo estricto, `noUncheckedIndexedAccess`) · Vite 8 · Tailwind CSS 4 · React Router 8 ·
GSAP 3 + ScrollTrigger · Lenis (sólo con mouse/trackpad y sin movimiento reducido) · Lucide · Vitest · Playwright.
Tipografías autoalojadas con Fontsource: Cormorant Garamond (títulos) y Manrope (texto).

## Funcionalidades

- **Inicio**: hero con fotografía que cambia lentamente y buscador (comprar/alquilar, tipo, ubicación) que muestra en vivo cuántas propiedades coinciden y redirige al catálogo con los filtros en la URL; propiedades destacadas a pantalla completa; exploración por ubicación; sobre ÁUREA; tasaciones; footer.
- **Catálogo** (`/propiedades`): 18 propiedades ficticias (casas, departamentos, dúplex, terrenos y locales). Filtros combinables por operación, tipo, ubicación, moneda + precio mínimo/máximo, dormitorios, baños y superficie; orden por recientes, menor y mayor precio; contador, chips de filtros activos, limpieza, estado sin resultados y cajón de filtros en móvil. Todo vive en los parámetros de la URL.
- **USD y ARS nunca se comparan**: el filtro de precio exige elegir moneda, y al ordenar por precio los resultados se agrupan por moneda y operación (venta en dólares, alquiler mensual en dólares, alquiler mensual en pesos).
- **Detalle** (`/propiedades/:slug`): galería con deslizamiento táctil, miniaturas y teclado; visor ampliado; ficha técnica (superficie cubierta y total, dormitorios, baños, cochera, expensas, referencia); características y amenities; mapa orientativo de la zona (OpenStreetMap, sin dirección); relacionadas; favoritos; compartir (Web Share API o copia al portapapeles); consulta por WhatsApp con mensaje armado según la propiedad.
- **Favoritos** (`/favoritos`): guardado en `localStorage`, sincronizado entre pestañas, desde inicio, catálogo y detalle.
- **Nosotros, Tasaciones, Contacto**: formularios con validación, mensajes de error, foco en el primer error y estado de confirmación.
- **Créditos fotográficos** (`/creditos`), **404**, SEO por página (título, descripción, canonical, Open Graph, Twitter), favicon propio e imagen Open Graph.

## Formularios: modo demostración e integración futura

Sin configuración, los formularios **no envían datos**: validan y muestran claramente "tu solicitud no se envió",
con el resumen de lo que se habría enviado. Para conectarlos a un backend, definí en `.env`:

```bash
VITE_LEADS_ENDPOINT=https://tu-api.com/leads
```

`src/services/leadService.ts` hará `POST` con JSON `{ kind: 'tasacion' | 'contacto', data, createdAt }` y espera una respuesta 2xx.
Sirve con una función de Netlify, Formspree, un webhook de n8n/Make o tu API.

## Arquitectura

```
src/
  config/      datos del sitio (contacto de demo, navegación)
  data/        propiedades, ubicaciones e imágenes (fuente única, lista para reemplazar por una API)
  services/    propertyService (consultas) y leadService (formularios)
  lib/         filtros y URL, formato de moneda/superficie, validación, WhatsApp, motor de movimiento
  hooks/       favoritos, filtros en URL, SEO, entradas al scroll, media queries
  components/  layout, home, property, search, ui
  pages/       una por ruta (carga diferida salvo el inicio)
e2e/           pruebas Playwright
animation-plans/  auditoría de movimiento y decisiones
scripts/shoot.mjs capturas de revisión visual a varios anchos
```

Para conectar una API, reemplazá las funciones de `propertyService` manteniendo sus firmas.

## Diseño

- **Idea**: ÁUREA significa "de oro", como la proporción áurea. La composición usa esa proporción: divisiones 38,2 / 61,8 (hero, detalle, tasaciones) y fotografías recortadas al rectángulo áureo (1,618 : 1).
- Paleta de marca: verde bosque `#202820`, oliva `#78816B`, marfil `#F5F2EB`, arena `#C2B39B`, negro `#181818`. El oliva no se usa para texto chico sobre marfil (contraste 3,6:1); para eso hay un oliva oscurecido `#545B4A` (6,4:1).
- Sin degradados, sombras en reposo, glassmorphism ni tarjetas redondeadas: las superficies se separan por tono.
- Cinco tamaños de texto, esquinas rectas, un solo estilo de botón.

## Movimiento

Entradas escalonadas por sección, revelado de fotografías con máscara (`clip-path`), parallax sutil, fundido lento de la foto del hero,
transición entre páginas, tarjeta de tasación que se endereza con el scroll, menú y cajón con entrada y salida, galería con transición
direccional y microinteracciones de presión en todo lo que se toca. Con `prefers-reduced-motion` se quitan desplazamientos y escalas y
se conservan los cambios de color y opacidad. Detalle de la auditoría en `animation-plans/README.md`.

## Imágenes

Fotografías de Unsplash (Licencia Unsplash, uso comercial permitido), servidas desde su CDN con tamaños responsive, `srcset` y lazy loading.
Ninguna se repite entre propiedades (lo verifica una prueba unitaria). Son **ilustrativas**: no muestran inmuebles reales. La lista completa
con autores está en `/creditos`. Si una foto no carga, el bloque conserva su forma y su texto alternativo.

## Despliegue en Netlify

`netlify.toml` ya define el build (`npm run build` → `dist/`), la redirección SPA y headers de caché y seguridad. No se realizó ningún deploy.

## Antes de publicar con un cliente real

- Reemplazar correo (`hola@aurea.example`), teléfono y número de WhatsApp de demostración en `src/config/site.ts`, y las redes sociales.
- Reemplazar propiedades, precios y fotos por los reales (`src/data/`).
- Configurar `VITE_SITE_URL` y `VITE_LEADS_ENDPOINT`.
- Revisar los textos institucionales de Nosotros con la información real de la inmobiliaria (matrícula, equipo, dirección).
