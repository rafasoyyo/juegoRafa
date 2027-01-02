# Design

## Context

`main` solo admite cambios por PR, así que un workflow no puede subirle un commit. `dev` no está protegida. El número que ve el adulto sale de `package.json` al compilar.

## Goals / Non-Goals

**Goals:** que nadie escriba un número a mano y que cada compilación publicada se distinga.

**Non-Goals:** decidir solo cuándo se publica o qué tipo de versión es.

## Decisions

### El commit de la versión va en la etiqueta y se copia a `dev`

El workflow hace el commit sobre `main` y sube solo la etiqueta. Así el código etiquetado es exactamente el publicado, con su número en `package.json`. Después registra lo mismo en `dev`, y `main` lo recibe en la siguiente fusión. Alternativa descartada: abrir una PR automática a `main`, que añade un paso a mano por versión.

### `main` tiene que ir al día

Si `package.json` no coincide con la última etiqueta, no se publica: `main` aún no trae el registro de la versión anterior y repetiría sus novedades.

### La etiqueta, después de publicar

Si fallan las pruebas o Firebase, no queda etiqueta y el número se reutiliza. El registro va en otro trabajo, que se puede repetir sin publicar de nuevo.

### El contador de las previews es el del workflow

`github.run_number` sube solo y es común a todas las ramas. No hace falta guardar nada.

## Risks / Trade-offs

- [Se apunta algo en `dev` entre la fusión en `main` y la publicación] → Al registrar solo se quitan de «Próxima versión» las líneas publicadas; el resto sigue pendiente.
- [Se protege `dev` más adelante] → El registro fallaría sin afectar a lo publicado; habría que permitir al workflow saltarse la regla.
- [Dos ramas apuntan novedades a la vez] → Conflicto normal de Git en el CHANGELOG, de una línea.
