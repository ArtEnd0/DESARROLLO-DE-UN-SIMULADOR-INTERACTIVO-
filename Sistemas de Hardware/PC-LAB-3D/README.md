# PC LAB 3D — Virtual Computer Simulator

Laboratorio educativo en español para ensamblar hardware virtual, configurar el firmware e instalar Windows o Linux mediante flujos simulados. Los discos, las herramientas de diagnóstico y los comandos operan sobre datos de la aplicación.

## Inicio

Se requiere Node.js 22 o posterior y un navegador moderno. El proyecto no tiene dependencias externas ni necesita instalar paquetes.

```sh
node scripts/serve.mjs
```

Abre [el laboratorio local](http://127.0.0.1:4173). Con npm también puedes usar `npm start`.

## Primera práctica

1. En **Ensamblaje 3D**, usa **Anclaje** y **Pieza** para instalar o arrastra la ficha sobre la escena. La rueda acerca y aleja. Puedes cambiar a **Desplazar** para mover el encuadre. El botón virtual del gabinete también inicia el POST.
2. Una combinación para comenzar es ASUS TUF B650-PLUS, Ryzen 5 7600, Kingston 8 GB DDR5, pasta MX-4, Wraith Stealth, fuente de 650 W, SSD 990 PRO y monitor. Conecta ATX, EPS, CPU FAN, POWER SW y HDMI para completar el POST.
3. En **Instalación de SO**, la estación preconfigurada permite comenzar directamente. Formatea el USB, crea el medio e insértalo. Usa USB como primera prioridad en BIOS. Windows 11 utiliza el perfil virtual GPT, UEFI, TPM y Secure Boot. Usa el particionado automático o crea una EFI FAT32 y una unidad de destino.
4. Para practicar arranque dual, conserva la partición EFI y reserva espacio para ambos sistemas al particionar. Después de la primera instalación usa **Nueva instalación**. El selector del escritorio permite elegir el sistema instalado.
5. Los proyectos se guardan en este navegador. Usa el JSON de **Mis proyectos** para conservar una copia o mover el avance. El presupuesto se descarga como CSV o se guarda como PDF desde la impresión del navegador. La referencia editable en Bs usa un factor fijo de 6,96 por USD.

## Pruebas y despliegue

```sh
node --test
node scripts/build.mjs
node scripts/serve.mjs dist
```

Publica el contenido de `dist/` en cualquier alojamiento estático con HTTPS. Las rutas funcionan mediante fragmentos de URL, por lo que el servidor no necesita reglas de reescritura. El progreso queda asociado al origen de publicación y al perfil del navegador.

## Estructura

- `src/catalog.js` — inventario extensible, conectores e imágenes ISO virtuales.
- `src/engine.js` — anclajes, reglas de compatibilidad, POST, discos, instalación y evaluación.
- `src/scene.js` — geometría procedural propia, proyección en Canvas, selección, cámara y cableado.
- `src/install.js` — instaladores educativos, particiones, escritorios e intérprete virtual.
- `src/app.js` — navegación, firmware, catálogo, diagnóstico, proyectos y exportaciones.
- `test/` — pruebas del motor y prueba de navegación con un DOM simulado.

## Alcance técnico

La interfaz usa módulos ES y Canvas 2D para proyectar geometría tridimensional. La escena emplea iluminación aproximada por cara, modelos compartidos por categoría y resolución adaptativa al ajuste gráfico. El catálogo crea miniaturas procedurales conforme se desplaza la página y abre la pieza en el inspector. Los instaladores y escritorios comparten flujos educativos por familia, con requisitos simplificados por sistema. Los casos de diagnóstico son ejercicios de selección de una corrección. Los perfiles de memoria, la virtualización y el modo SATA se conservan como ajustes educativos con efectos limitados. Los datos de compatibilidad y precio son referencias didácticas.
