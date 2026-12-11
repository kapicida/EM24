# Portafolio de Pablo Tomasella

Portafolio estático de Ingeniería Electrónica para la rama `gh-pages` de `kapicida/EM24`. La portada, las fichas, las imágenes y los archivos de las apps se sirven desde esta carpeta. Cada proyecto tiene una dirección propia en `proyectos/`.

## Actualizar el contenido

1. Editá `proyectos.json`. Ahí están el perfil, el proyecto destacado, el enlace a la exposición, las descripciones, los créditos y las versiones de las apps.
2. Para actualizar una descarga, copiá el ZIP original a `descargas/` y cambiá `descarga` y `tecnologia` en la ficha. El sitio calcula el tamaño automáticamente.
3. Para sumar un proyecto, copiá una ficha existente, asignale un `slug` único y completá sus textos e imágenes. Las imágenes van en `assets/`. Incluí una descripción en `imagenAlt`. Podés omitir `demostracion` para crear una ficha común. Conservá el `slug` al actualizar un proyecto para mantener sus enlaces.
4. Ejecutá el generador desde esta carpeta con Node.js. Usa módulos incluidos en Node y genera HTML que se puede abrir directamente en el navegador.

~~~sh
node generar.mjs
~~~

Abrí `index.html` para revisar el sitio. Para generar también una copia en un único archivo que se pueda llevar sin conexión, indicá una ruta de salida fuera de esta carpeta.

~~~sh
node generar.mjs --portable ../Portafolio_Pablo_Tomasella.html
~~~

La copia portable incluye todas las fichas, imágenes, gráficos y ZIP del catálogo. La exposición completa y los demás enlaces externos requieren conexión.

## Modificar el diseño y las demostraciones

- `assets/estilos.css` contiene el diseño general, la adaptación a pantallas angostas y las preferencias de movimiento reducido.
- `assets/interacciones.js` maneja filtros, pestañas, lectura del cursor, imágenes ampliadas y navegación del HTML portable.
- `laboratorio.mjs` genera las demostraciones del amplificador, el desarrollo nodal RLC y el ejemplo de Bode. El campo `demostracion` de la ficha puede ser `amplificador`, `nodos` o `bode`.
- `assets/oscilogramas.json` conserva las muestras y los resultados de ngspice a 1 kHz, con carga de 32 Ω y R13 de aproximadamente 126 kΩ. Los niveles de 30, 70 y 100 mV son amplitudes pico de entrada.
- El ejemplo nodal usa R = 32 Ω, L = 0,2 H y C = 500 µF. El ejemplo de Bode reproduce la transferencia de la vista previa de la app y calcula las curvas durante la generación del sitio.

## Publicación en GitHub Pages

Subí la carpeta a la rama `gh-pages`, con `index.html` y `.nojekyll` en la raíz. En **Settings → Pages**, elegí **Deploy from a branch**, la rama **gh-pages** y la carpeta `/ (root)`. Las rutas relativas funcionan bajo el prefijo `/EM24/`. Para futuras actualizaciones, subí el catálogo, los recursos y los HTML regenerados a la misma rama.
