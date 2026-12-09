# LA.PAKI GEMZZ

Web de gemas dentales en Jerez de la Frontera: trabajos realizados, catálogo, cuidados y contacto para reservar por Instagram.

Web: https://andreszambranalinares-stack.github.io/lapakigemzz/

![Portada de LA.PAKI GEMZZ](assets/og.jpg)

## Contenido

- Portada con el logotipo y una gema 3D que gira sola, dibujada en canvas sin librerías.
- Mural de trabajos con visor de fotos.
- Piezas disponibles, cómo pedir cita, cuidados y preguntas frecuentes.
- Diseño adaptado a móvil, tablet y escritorio.

## Ejecutar en local

No requiere dependencias ni compilación.

```sh
git clone https://github.com/andreszambranalinares-stack/lapakigemzz.git
cd lapakigemzz
```

Abre `index.html` en el navegador o sirve la carpeta con un servidor estático.

## Estructura

| Archivo o carpeta | Contenido |
| --- | --- |
| `index.html` | Contenido y estructura semántica. |
| `styles.css` | Diseño, adaptación a pantallas y animaciones. |
| `app.js` | Cabecera, lista de piezas y visor de fotos. |
| `js/gems.js` | Piezas del catálogo (códigos del PDF) y su dibujo en SVG. Para añadir o quitar piezas se edita este archivo. |
| `js/gem3d.js` | Gema 3D de la portada. |
| `assets/` | Logotipo, fotografías y catálogo en PDF. |

Tecnologías: HTML, CSS y JavaScript, sin frameworks. Se publica con GitHub Pages al subir cambios a `main`.

## Derechos

Las fotografías, el logotipo y el catálogo pertenecen a la identidad de LA.PAKI GEMZZ. Su presencia en este repositorio no concede permiso de reutilización.

Desarrollado por Andrés Zambrana Linares.
