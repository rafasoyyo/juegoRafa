# juegoRafa

Juego web de plataformas 2D, de estilo vectorial plano y redondeado, para niños de **4 a 6 años** que aún no leen ni suman. Rufo el zorro corre por el mundo, golpea bloques «?» que sueltan galletas y, al llegar a la bandera de cada nivel, resuelve una prueba corta con ayuda de Lalo el búho. Es educativo, sin vidas ni «game over», y se instala como PWA en móvil o tablet.

> Todo es original: personajes, arte y sonido son propios o libres, con la licencia anotada. No hay nada de terceros con copyright.

## Características

- **Móvil y táctil primero**, en horizontal (el teclado sirve para desarrollar en escritorio).
- **Sin consignas que leer**: las consignas son dibujo, y Lalo señala y guía. A partir del mundo 4, algunas preguntas de la bandera llevan cuentas o palabras para los niños de 5 a 8 años.
- **Sin derrota**: un fallo es un rebote suave y una pista. Las estrellas van de 0 a 3 y salen de las galletas y de la prueba de la bandera; con 0, una pantalla de ánimo invita a repetir la fase.
- **Tres mundos de 12 niveles**, cada uno con su mapa, sus enemigos y un castillo final con medalla:
  1. *El camino del arcoíris*: contar.
  2. *El río de los números*: cómo está hecho un número hasta el 10. Abierto con 6 años o más, o al llegar al nivel 12 del mundo 1.
  3. *La isla de los dinosaurios*: patrones y formas. Abierto con 7 años o más, o al llegar al nivel 12 del mundo 2.
- **Retos en el recorrido** de los mundos 2 y 3 (puentes, barcas, puertas de piedra, géiseres…), que nunca atascan: al tercer fallo, Lalo ayuda.
- **Prueba de la bandera** al final de cada nivel, de 3 preguntas y adaptada a la edad del perfil. Hay 36 tipos: contar, comparar, series, formas, memoria, repartir, la recta numérica, completar el 10, simetría…
- **Galletas y tienda**: las galletas se gastan en gorros, gafas, capas y colores para Rufo.
- **Perfiles de niño** con alias y edad, guardados solo en el navegador.
- **Música y efectos sintetizados**, con un único botón de silencio (el altavoz de Lalo).
- **PWA**: instalable, a pantalla completa y con juego sin conexión.

## Requisitos

- Node.js 24 o superior
- npm

## Empezar

```bash
npm install
npm run dev
```

`npm run dev` arranca Vite con `--host`: abre la dirección de red que muestra en el móvil, conectado a la misma wifi, para probar con el tacto.

## Comandos

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo accesible desde la red local |
| `npm run build` | Comprobación de tipos (`tsc --noEmit`) y build de producción en `dist/` |
| `npm run preview` | Sirve el build de `dist/` |
| `npm test` | Pruebas con Vitest |
| `npm run deploy` | Build y despliegue en Firebase Hosting (proyecto `juegorafa-edu`) |

## Stack

Phaser 4 · TypeScript (strict) · Vite · vite-plugin-pwa (Workbox) · Vitest · Firebase Hosting.

Firebase Auth y Firestore están previstos para la fase 3; hoy el progreso vive en `localStorage`.

## Estructura

```
src/
  main.ts            arranque de Phaser y escenas
  game/              motor: escenas, UI, audio, enemigos, niveles, perfiles, estado
  learning/          lógica pedagógica en TypeScript puro (pruebas, puntuación)
content/levels/      los recorridos de cada mundo en JSON (arcoiris/, rio/ e isla/)
public/              arte SVG, fuentes, iconos (con LICENSES.md)
scripts/             utilidades (generación de iconos)
docs/PROPUESTA.md    propuesta educativa y técnica completa
openspec/            especificaciones y cambios (flujo spec-driven)
```

Regla de arquitectura: `src/learning/` no importa `phaser` ni `firebase`, así se prueba sin navegador.

## Cómo se trabaja

El proyecto sigue un flujo con [OpenSpec](https://github.com/Fission-AI/OpenSpec): cada cambio se propone, se especifica y se implementa por tareas.

- `openspec/specs/`: comportamiento vigente, una carpeta por capacidad.
- `openspec/changes/`: cambios en curso; los terminados van a `archive/`.
- `openspec/config.yaml`: contexto y reglas que usan los asistentes de IA.

Contenido nuevo (niveles, retos) va como datos en `content/`, sin tocar el motor. Consulta [AGENTS.md](AGENTS.md) para las convenciones.

## Versiones

Lo que trae cada versión está en [CHANGELOG.md](CHANGELOG.md), y su número se ve en la esquina de la pantalla de inicio. Los números los pone GitHub Actions con `scripts/version.mjs`; `package.json` no se cambia a mano.

**Previews.** Cada una lleva la versión de su rama, el nombre de la rama y un contador, por ejemplo `1.0.0-mundo4.57`. Solo existe en la preview: no deja commit ni etiqueta.

**Producción:**

1. Cada PR con algo que se note apunta su novedad en «Próxima versión» del `CHANGELOG.md`.
2. Fusionar `dev` en `main` por PR. Esto no publica nada.
3. Lanzar a mano en GitHub Actions, desde `main`, «Despliegue a producción (Firebase)» y elegir en el desplegable qué número sube:

   | Valor | Cuándo | Desde la 1.4.2 queda |
   | --- | --- | --- |
   | `mayor` | un cambio grande del juego | 2.0.0 |
   | `minor` | novedades, como un mundo | 1.5.0 |
   | `patch` | arreglos | 1.4.3 |

El workflow calcula el número, prueba, compila y publica. Después crea la etiqueta y la versión de GitHub, y deja en `dev` un commit con `package.json` y el `CHANGELOG.md` al día. `main` lo recibe en la siguiente fusión, y sin ella no deja publicar otra versión. Si falla solo el trabajo «registrar», se repite con «Re-run failed jobs».

`npm run deploy` publica desde el ordenador sin poner número: mejor no usarlo para producción.

## Hoja de ruta

Hechos: los mundos 1 a 6 con sus castillos, el mundo 8 (oculto hasta que esté el 7), la tienda de Rufo y los perfiles locales. Pendientes: el mundo 7 y los siguientes, auth y progreso en Firestore, panel de padres (candado, límite de tiempo, idioma) y voz grabada. El detalle está en [docs/PROPUESTA.md](docs/PROPUESTA.md).

## Privacidad y licencias

El juego está pensado para menores: sin publicidad, sin analítica con identificadores personales, con datos mínimos (alias, edad, avatar, progreso) y con consentimiento del tutor antes de sincronizar nada (RGPD y COPPA). Todos los recursos gráficos y tipográficos están registrados en [public/assets/LICENSES.md](public/assets/LICENSES.md). El código se distribuye bajo la licencia de [LICENSE](LICENSE).
