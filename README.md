# LA.PAKI GEMZZ

Web de gemas dentales en Jerez de la Frontera. Un escaparate visual con trabajos, catálogo, cuidados y contacto para reservar por Instagram.

**[Ver la web](https://andreszambranalinares-stack.github.io/lapakigemzz/)** · [Código](https://github.com/andreszambranalinares-stack/lapakigemzz)

![Portada de LA.PAKI GEMZZ](assets/og.jpg)

## Qué incluye

- Portada con el logotipo y una gema 3D que gira sola (canvas, sin librerías).
- Mural de trabajos con visor de fotos.
- Piezas disponibles, cómo pedir cita, cuidados y preguntas frecuentes.
- Adaptada a móvil, tablet y escritorio.

## Ejecutar en local

No requiere instalación de dependencias ni compilación. Clona el repositorio y abre `index.html` en el navegador, o sirve la carpeta con un servidor estático.

```sh
git clone https://github.com/andreszambranalinares-stack/lapakigemzz.git
cd lapakigemzz
```

## Estructura

| Archivo o carpeta | Contenido |
| --- | --- |
| `index.html` | Contenido y estructura semántica. |
| `styles.css` | Diseño, adaptación a pantallas y animaciones. |
| `app.js` | Cabecera, lista de piezas y visor de fotos. |
| `js/gems.js` | Piezas del catálogo (códigos del PDF) y su dibujo SVG. **Para añadir o quitar piezas, se edita aquí.** |
| `js/gem3d.js` | Gema 3D de la portada. |
| `assets/` | Logotipo, fotografías y catálogo PDF. |

**HTML · CSS · JavaScript**, sin frameworks ni compilación. Se publica sola con GitHub Pages al subir a `main`.

Las fotografías, el logotipo y el catálogo forman parte de la identidad de LA.PAKI GEMZZ; su presencia aquí no concede permiso de reutilización.

Desarrollado por **Andrés Zambrana Linares**.
