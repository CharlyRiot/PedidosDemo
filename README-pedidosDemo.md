# Demo PWA de Pedidos (Comida)

Demo PWA para portafolio enfocada en comida: interfaz elegante, funcional y muy
facil de navegar. Diseno responsive, optimizado para movil, con paleta rojo y
amarillo y transiciones suaves.

## Demo

- En construccion
- Panel admin en pagina dedicada (`/admin.html`) accesible con triple click en el logo
- Datos persistidos en localStorage para la demo
- Imagenes cargadas desde archivos locales (data URL)
- En produccion, se recomienda subir imagenes a Firebase Storage u otro storage
- Promo del dia editable desde admin (precio grande y visible en la pagina)

## Objetivo

- Rapida y clara en movil
- Navegacion simple con flujos evidentes
- Visual atractivo (rojo/amarillo) sin saturar
- Transiciones suaves y coherentes

## Instalacion

Requisitos: Node.js 18+

```bash
npm install
```

## Desarrollo

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Deploy

Pensado para desplegar en Vercel conectado a GitHub.
Con cada push a `main`, Vercel construye y publica automaticamente.

## PWA Checklist

- Manifest con nombre, iconos y colores
- Service Worker para cache basico y offline
- Metas de tema para Android/iOS
- Lighthouse: performance y accesibilidad

## Diseno

- Paleta:
  - Vino oscuro: #5A001A
  - Vino medio: #7A0F2E
  - Amarillo mostaza: #F5A300
  - Amarillo brillante: #FFB703
  - Rojo intenso: #D62828
  - Rojo oscuro: #B11226
  - Verde fresco: #2E7D32
  - Crema fondo: #FFF1CC
- Tipografia:
  - Display: "Abril Fatface"
  - Texto: "DM Sans"
- Fondo: textura o gradiente suave, no plano
- Animaciones: entrada y transiciones sutiles

## Estructura de pantallas

- Home: hero, categorias, platos destacados, CTA
- Detalle: imagen, descripcion, ingredientes, precio, acciones
- Carrito: items, cantidades, resumen, CTA
- Pago: metodo, direccion, resumen final

## Contacto

- Email: emm987654@outlook.com
