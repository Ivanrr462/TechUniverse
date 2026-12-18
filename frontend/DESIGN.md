# TechUniverse — Dirección artística v4

> **v5 (unslop, 2026-12-18).** Fondo de papel cálido (`bg #f6f3ed`, `surface #ebe6dc`, `card #fffdf9`),
> misma tinta verde del logo y el amarillo solo en la etiqueta de descuento, ahora una etiqueta de
> radio 4 en IBM Plex Mono. Precios, especificaciones y recuentos van en IBM Plex Mono (la etiqueta de
> la estantería); la interfaz sigue en Mona Sans. Radio por tamaño: etiqueta 4, control y botón 10,
> panel 12, ficha 16; los botones de icono siguen redondos. Titulares sin punto final, con una línea
> secundaria debajo en `text-lead`; sin saludos como titular. Menú de la cabecera en minúscula.


> **v4 (15-12-2026) sustituye a la v3 en paleta, tipografía, home y fotos.** Donde esta cabecera
> contradiga a las secciones de abajo, manda esta cabecera.

- **Paleta** (decidida tras revisar tiendas de electrónica de referencia con el skill de taste:
  tono neutro y no intrusivo). Página `--bg #f7f7f7`, fichas `--card #ffffff`, superficie
  `--surface #ebebeb`, tinta verde casi negra `--ink #0d2a1c`, gris `--muted #56615b` (5,9:1).
  `--accent` = tinta (botones, enlaces, foco). Un solo color: `--highlight #f6e016`, **solo** como
  etiqueta de descuento con texto tinta; nunca como texto sobre claro. Sin crema ni tomate.
- **Tipografía**: Mona Sans variable autoalojada (`public/fonts/mona-sans-latin*.woff2`), titulares
  en 500 con tracking −4 % a tamaño display.
- **Fotos de producto: siempre sobre fondo blanco**, en fichas blancas. Fotos oficiales con el
  mismo estilo por tipo: móviles con la trasera detrás y la pantalla delante (renders oficiales,
  GSMArena), tablets de frente, portátiles abiertos de frente, teles de frente, cámaras de frente,
  auriculares en 3/4, juegos con la portada de frente (fotos de estudio de Coolblue). Archivos
  `public/products/of-<id>.webp`. Algunas son del modelo más cercano a la venta (p. ej. MacBook
  Pro M5 por M3 Max, AirPods Pro 3 por Pro 2). Los productos fuera de las
  secciones siguen con los recortes de la v3. Electrodomésticos ya no se vende: el frontend oculta la
  categoría y sus productos (`isRetiredCategory`) y sus fotos se han borrado.
- **Home estilo tienda Apple**: cabecera "Tienda." con la frase en gris, accesos a cada sección
  con su producto, y una sección por categoría (Smartphones, Portátiles, Tablets, Audio,
  Televisores, Fotografía, Videojuegos, Accesorios), cada una con su protagonista en tarjeta
  grande (con su ficha resumida) y una fila desplazable cuyas tarjetas igualan su alto; cierra una franja oscura de Ofertas con el número de rebajas y el descuento máximo. Las
  secciones y sus productos están en `SHELVES` (`src/routes/index.tsx`).

---

## Historial: v3

Documento de referencia del frontend (rama `front-end-v2`). Toda página nueva o rediseñada sigue
estas decisiones. La v3 sustituye a la v2 tras la crítica del 14-12-2026: la v2 se leía como una
plantilla editorial (mono, rojo por todas partes, franja oscura, fotos con fondos mezclados). La
referencia de la v3 es una tienda de producto minimalista: el producto recortado y grande, mucho
aire, titulares finos, botones píldora negros.

---

## 0. La idea

**El producto, solo, sobre el color de la marca.** Cada producto se muestra recortado, sin fondo,
sobre el Arena; nunca una foto con su mesa, su tienda o su estudio detrás. La interfaz es casi
monocroma (papel, arena, tinta) y deja que el objeto haga el trabajo.

**Carácter:** sereno, preciso, honesto.
**Mundo:** un mostrador limpio con luz de día: papel cálido, tinta casi negra.
**Detalle propio:** el recorte que sangra fuera de su marco (hero y promos) con una sombra suave
de suelo; en todo lo demás el recorte se queda centrado y quieto.

**Lo que dejamos atrás (v2):** IBM Plex Mono en etiquetas, línea técnica en mono, titulares en peso
500, botones rectangulares tomate, franja oscura de ofertas con retícula de puntos, pie oscuro,
fotos-escena a sangre, `multiply` sobre arena, lista de categorías a tamaño de título, bloque de
compromisos, cierre con foto, botón "Crear cuenta" en la cabecera.

---

## 1. Paleta cromática

La interfaz es **95 % neutra**. El tomate ya no es la acción principal: queda para el **descuento**
(`−15 %`), el **favorito activo** y el **glifo de la marca**.

| Token | Hex | Uso |
|---|---|---|
| `--bg` | `#f8f5ef` | Papel: fondo de página |
| `--surface` | `#efeae1` | Arena: suelo de los productos (hero, marcos, promos), pie, skeletons |
| `--card` | `#fdfbf8` | Hoja: paneles, inputs, menús |
| `--ink` | `#1f1b18` | Tinta: texto, botón primario, barra de garantía, foco |
| `--muted` | `#645c54` | Grafito: meta, precio tachado (6,0:1 sobre Papel) |
| `--line` / `--line-strong` | tinta 12 % / `#958c84` | Separadores / bordes de control |
| `--accent` | `#b8381f` | Solo favorito activo y glifo |
| `--accent-hover` | `#9e301b` | Cifra de descuento en las tarjetas (5,2:1 sobre Arena) |

- Los tokens `--inv-*` siguen en `styles.css` para páginas aún no rediseñadas, pero la tienda ya no
  tiene franjas oscuras: la única superficie Tinta es la barra de garantía.
- Semánticos (`--success`, `--warning`, `--error`, `--info`): texto + punto, nunca fondos llenos.
- Prohibido: degradados de color, texto con degradado, brillos, sombras de color.
- El detector marca `cream-palette`: es intencionado, el cliente eligió mantener el crema.

---

## 2. Tipografía

**DM Sans** variable (pesos 100-1000), autoalojada en `public/fonts/dm-sans-latin*.woff2`. Una
sola familia: **sin monoespaciada en la tienda** (el token `--font-mono` apunta a DM Sans para que
el código antiguo no cambie de aspecto; las cifras usan `.num` → `tabular-nums`).

| Token | Tamaño | Peso | Tracking | Uso |
|---|---|---|---|---|
| `--text-display` | 44 → 76 px | **300** | −3 % | H1 de la home |
| `--text-h1` | 32 → 44 px | **300** | −2 % | H1 de página y H2 de la home |
| `--text-h2` | 24 → 32 px | **300** | −2 % | Títulos de sección |
| `--text-h3` | 18 → 20 px | 500 | −1 % | Paneles |
| `--text-lead` | 18 → 20 px | 400 | 0 | Entradillas |
| cuerpo | 16 px | 400 | 0 | Texto |
| `--text-label` | 13 px | 400-500 | +1 % | Meta, descuento, barra de garantía |
| navegación / categorías | 12-13 px | 500 | +8 %, MAYÚSCULAS | Enlaces de la cabecera y nombres bajo los recortes |

- H1 y H2 en **300**; la jerarquía la da el tamaño. 500 solo para nombres en paneles, precios y
  botones.
- Las mayúsculas espaciadas se permiten **solo** en la navegación y bajo los recortes de categoría;
  nunca como etiqueta encima de un título.
- Precios: `1.599,99 €`, `tabular-nums`.

---

## 3. Espaciado

Base de **4 px**. Escala única (coincide con la de Tailwind):

| Token | px | Clase Tailwind |
|---|---|---|
| `--s-1` | 4 | `1` |
| `--s-2` | 8 | `2` |
| `--s-3` | 12 | `3` |
| `--s-4` | 16 | `4` |
| `--s-5` | 24 | `6` |
| `--s-6` | 32 | `8` |
| `--s-7` | 48 | `12` |
| `--s-8` | 64 | `16` |
| `--s-9` | 96 | `24` |
| `--s-10` | 128 | `32` |

Prohibido: `5`, `7`, `9`, `10`, `11`, `14`, `15` y valores arbitrarios (`mt-[13px]`).

### Layout

| Regla | Escritorio | Móvil |
|---|---|---|
| Contenedor | 1280 px máx. | ancho completo |
| Margen lateral (`--gut`) | 80 px (≥1280), 40 px (768-1279) | 24 px (16 a 320) |
| Cabecera fija (`--nav`) | 72 px | 56 px |
| Padding superior de sección | 96 px | 64 px |
| Padding inferior de sección | 64 px | 48 px |
| Título de sección → contenido | 48 px | 32 px |
| Separación entre tarjetas | 24 px | 12 px |
| Grupo interno (etiqueta → campo, nombre → precio) | 8 px | 8 px |
| Entre grupos dentro de un panel | 24 px | 16 px |
| Padding de panel | 24 px | 16 px |

Regla de agrupación: **el espacio dentro de un grupo siempre es menor que el espacio entre grupos.**
Rejilla de 12 columnas con 24 px de hueco (12 en móvil).

---

## 4. Bordes, radios y sombras

| Token | Valor | Uso |
|---|---|---|
| `--radius-xs` | 4 px | Skeletons de texto |
| `--radius-control` | 8 px | Inputs y selects |
| `--radius-panel` | 16 px | Paneles, miniaturas de la cesta |
| `--radius-frame` | 24 px | Marcos de producto, promos, hero en móvil |
| `--radius-pill` | 999 px | **Todos los botones** e icon buttons |

- Casi sin bordes: las secciones se separan con aire (96-128 px), no con líneas.
- Sombras: solo la sombra de suelo del recorte grande del hero
  (`drop-shadow 0 32px 32px tinta 14 %`) y `--shadow-overlay` en menús y toasts.
- Foco: anillo de 2 px en Tinta con 2 px de separación.

---

## 5. Componentes

### Botones

| Variante | Aspecto | Cuándo |
|---|---|---|
| Primario | Píldora Tinta, texto Papel 15-16/500, 44-48 px | La acción de la vista. Una por vista |
| Secundario | Píldora transparente con borde `--line-strong` | Alternativa |
| Enlace | Texto Tinta con hairline que se completa en hover | "Ver todo el catálogo", producto del hero |
| Icono | Círculo de 44 px (40 en tarjeta), icono 18-20 | Buscar, cesta, cuenta, favorito, añadir |

Hover: el primario aclara a `#3a342f` y sube 1 px; pulsado baja y escala 0,985.

### Tarjeta de producto

```
┌──────────────────────────┐  marco Arena, radio 24, 1:1
│ −15 %                 ♡  │  descuento en texto (sin caja); corazón solo en hover con ratón
│        [ recorte ]       │  producto sin fondo, 12 % de aire
└──────────────────────────┘
  Portátiles                  13 Grafito (oculto en la versión compact de la home)
  MacBook Pro 14" M3 Max      16/400, 2 líneas máx.
  M3 Max · 36 GB · 1 TB       línea técnica, 13 Grafito (oculta en compact)
  3.499,00 €  3.999,00 €  (+) precio 16/500 · tachado · añadir: círculo con borde
```

- `compact` (home): foto, nombre, precio y los dos botones.
- El tomate no aparece en la tarjeta salvo la cifra del descuento y el corazón activo.

### Home (4 bloques)

1. **Hero**: franja Arena a todo el ancho. H1 display 300, una frase con el número de productos,
   botón "Ver la tienda" y un enlace al producto del hero con su precio. Recorte grande (solo
   modelo exacto, ≥ 600 px) que sangra por la derecha.
2. **Compra por categoría**: 9 recortes sobre el Papel, sin marco, con el nombre en mayúsculas
   debajo.
3. **Dos promos**: "Ofertas activas" y una categoría destacada (Fotografía). Marco Arena 4:3, texto
   arriba a la izquierda, recorte abajo a la derecha.
4. **Recién llegados**: 4 tarjetas `compact`.

La garantía y los descuentos viven en la **barra de garantía** de la cabecera (enlaza a
`/ayuda#garantia`). Si la API falla, solo el hero muestra el error con "Volver a intentarlo" y el
resto de bloques no se pinta.

### Paneles, toasts, estados

Paneles en Hoja con radio 16, toasts con `--shadow-overlay`, estados vacíos con icono 24 + título +
una frase + una acción. Skeletons en Arena con la forma final.

---

## 6. Iconografía

Lucide, trazo 1,5, 18-20 px, `currentColor`. Sin iconos delante de títulos ni emojis. Los iconos de
categoría solo aparecen si un recorte no carga.

---

## 7. Fotografía

### Recortes de producto (regla única)

- **Todo producto se muestra recortado, sin fondo**, sobre el color de su marco. No hay escenas ni
  fotos con su fondo en la tienda.
- Archivos: `public/products/{clave}.webp` (lado largo ≤ 900 px) y `public/products/480/{clave}.webp`.
  WebP con transparencia, recortados al borde del producto.
- `src/data/product-photos.json`: `{ id: { src, w, h, standin? } }`. `getProductPhoto()` devuelve
  `src` + `srcSet` (480w / original). `ProductImage` lo pinta con `object-contain` y el aire que
  pida el sitio (`pad`).
- **Exactos** (`standin` ausente): foto del modelo concreto. Solo estos pueden ir en el hero o en
  una promo (`hasHeroPhoto`: exacto y ≥ 600 px).
- **Orientativos** (`standin: true`): foto de un modelo parecido o, si no hay, de un producto del
  mismo tipo (un frigorífico, una tostadora). Valen para tarjetas y la fila de categorías.

### Cómo se generan (scripts fuera del repo)

1. Fotos de Wikimedia Commons y de la API.
2. Fondo eliminado en local con **rembg** (`birefnet-general-lite`; `isnet-general-use` cuando
   corta mejor). Fotos con fondo blanco: recorte por color desde los bordes. PNG ya transparentes:
   su propio canal alfa.
3. Limpieza: se quitan motas (< 6 % de la pieza mayor), se recorta al contenido.
4. Revisión a ojo en hoja de contactos sobre Arena; se descartan expositores, cajas, fotos
   parciales y reflejos.

Provisional para la demo: el siguiente paso es subir los recortes al backend (o las fotos oficiales
de cada fabricante) y que la API los sirva.

### Marca

El glifo `public/brand/logo-mark.svg` (planeta con anillo, tomate) + "TechUniverse" en DM Sans 500.
Sin degradados, sombras ni baldosas.

---

## 8. Responsive

Breakpoints de Tailwind: `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Se comprueba a 390, 768, 1024 y 1440,
y a 320 no puede haber scroll horizontal.

| Elemento | < 640 | 640-1023 | ≥ 1024 |
|---|---|---|---|
| Rejilla de productos | 2 columnas, hueco 12 | 3 columnas, hueco 24 | 4 columnas, hueco 24 |
| Cabecera | Barra de garantía (solo "Garantía oficial de 2 años") + logo + buscar + cesta + cuenta + menú; menú a pantalla completa con las 9 categorías | Desde 768, enlaces en mayúsculas visibles | Enlaces + iconos; sin botón "Crear cuenta" |
| Cesta en la cabecera | **Siempre visible**, también sin sesión | Igual | Igual |
| Filtros del catálogo | Barra "Filtrar · Ordenar" → bottom sheet | Igual | Columna lateral de 256 px, fija al hacer scroll |
| Ficha de producto | Galería → info → barra de compra fija abajo (64 px + safe area) | Igual | Galería 7 col. + info 5 col. fija |
| Cesta | Lista → resumen → barra fija "Tramitar pedido" | Igual | Lista 8 col. + resumen 4 col. fijo |
| Hero de la home | Texto, botón, recorte 3:2 debajo; todo en ≤ 1 pantalla | Igual | Franja Arena a todo el ancho; texto 6 col. + recorte 6 col. que sangra a la derecha |
| Fila de categorías | Carrusel horizontal con scroll-snap, 128 px por categoría | Igual | 9 columnas |
| Promos | Una debajo de otra, 4:5 | 5:4 | Dos columnas, 4:3 |

Reglas:
- Área táctil mínima **44 × 44** en todo control fuera de texto corrido.
- Los textos no se encogen para caber: se reparten en más líneas.
- En móvil los contenidos densos se simplifican (menos columnas en tablas), no se reducen de escala.
- La barra fija nunca tapa contenido: el `padding-bottom` de la página suma su altura.

---

## 9. Interacción y movimiento

**El movimiento explica; nunca decora.** Solo se mueven tres cosas:

1. **La entrada del hero de la home**, una vez al cargar: el texto sube y el recorte entra 120 ms
   después.
2. **Las respuestas al puntero** (tabla de abajo).
3. **Los cambios de estado**: un número que cambia, un panel que se abre, un toast.

### Tokens

| Token | Valor | Uso |
|---|---|---|
| `--m-in` | 150 ms | Entrada de hover |
| `--m-out` | 120 ms | Salida de hover |
| `--m-press` | 90 ms | Pulsado |
| `--m-panel` | 200 ms | Abrir menú, sheet o toast |
| `--m-close` | 120 ms | Cerrar |
| `--m-image` | 600 ms / 400 ms | Zoom de foto, entrada / salida |
| `--ease` | `cubic-bezier(.2, .8, .2, 1)` | Toda la interfaz |
| `--ease-enter` | `cubic-bezier(.22, 1, .36, 1)` | La entrada del hero y los paneles |

### Respuestas

| Elemento | Respuesta |
|---|---|
| Botón | Paso de color + 1 px arriba; pulsado 1 px abajo y escala 0,985 |
| Enlace | Subrayado de 1 px que se dibuja de izquierda a derecha |
| Tarjeta de producto | Zoom 1,04 del recorte dentro del marco; el nombre subraya; el corazón aparece (solo con ratón) |
| Categoría (fila de la home) | El recorte sube 4 px |
| Promo | El recorte hace zoom 1,03 y la flecha avanza 4 px |
| Tarjeta enlazada con caja | Sube 2 px + `--shadow-hover` |
| Navegación | Panel de categorías tras 150 ms de intención, entra con 6 px de caída |
| Página actual | Barra de 2 px bajo su palabra en la navegación |
| Añadir a la cesta | El botón muestra un check 1,2 s, el contador de la cesta cambia de cifra y aparece un toast con "Ver cesta" |
| Eliminar de la cesta | La fila se retira y aparece un toast con "Deshacer" |

### Prohibido

- Aparecer al hacer scroll, escalonar tarjetas, parallax, scroll secuestrado.
- Rebotes, `transition-all`, `hover:scale` en tarjetas, rotaciones, brillos.
- Animar `width`, `height`, `top`, `left` o márgenes: solo `transform`, `opacity` y colores.
- Volver a animar la rejilla al cambiar de filtro o de página.

### Movimiento reducido

Con `prefers-reduced-motion: reduce` todo queda en reposo: sin entrada del hero, sin zoom, sin
desplazamientos. Los cambios de estado siguen viéndose (color, contenido). Nada queda oculto.

---

## 10. Voz (resumen)

- Español en todo: también 404, errores y `aria-label`.
- Vocabulario fijo: **cesta** (no carrito), **favoritos** (no wishlist), **tienda**, **crear cuenta**,
  **iniciar sesión**.
- Sin exclamaciones, sin "premium", sin "experiencia", sin promesas que no se puedan comprobar.
- Los títulos nombran la cosa: "Portátiles", "Tu cesta", "Resultados para «iphone»".
- Los errores dicen qué pasó y qué hacer: "Este producto ya no está disponible. Mira otros
  portátiles."
- **Promesas confirmadas** (se pueden publicar): garantía de 2 años, garantía oficial y descuentos
  reales aplicados al instante.
- **Promesas de envío: no son ciertas y no se publican.** Se retiran "Envío 24/48h" (home y ficha),
  "Gratis en pedidos superiores a 50 €" (home) y "Envío: Gratis" (resumen de la cesta). Hasta que
  haya una política de envíos real, la cesta no muestra ninguna línea de envío y ninguna página
  promete plazos ni gastos.

---

## 11. Código

- Tokens: `src/styles.css` (`@theme`). Botones: `src/components/ui/Button.tsx`. Recortes:
  `src/components/ui/ProductImage.tsx` y `src/lib/product-media.ts`.
- Specimen antiguo `docs/identidad-visual.html`: refleja la v2, pendiente de actualizar.
