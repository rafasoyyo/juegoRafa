# Design

## Context

El estado guarda un gorro puesto y un conjunto de gorros. Las escenas pasan ese gorro al dibujar a Rufo.

## Goals / Non-Goals

**Goals:** que cada categoría sea una lista de datos con las mismas reglas de compra.

**Non-Goals:** combinar dos complementos de la misma categoría.

## Decisions

1. **Rufo lleva un conjunto** (`Outfit`): una cosa por hueco. Comprar, ponerse y calcular lo que falta reciben el hueco, así que no hay reglas aparte para las gafas.
2. **Lo guardado se amplía sin migrar**: los gorros siguen en `ownedHats` y `hat`, y lo demás va en un campo nuevo, `wardrobe`. Alternativa descartada: mover los gorros al campo nuevo, porque obligaría a convertir los perfiles.
3. **`FoxWear` junta los dibujos de lo que lleva** y los coloca según la postura. El nivel, el prólogo y los zorros quietos usan el mismo.
4. **Las gafas van debajo del gorro**, para que un ala ancha las tape y no al revés.
5. **Lo que lleva y las piernas se colocan después de la física** (`POST_UPDATE`). Antes iban un fotograma por detrás al correr; con el gorro apenas se notaba, pero las gafas se salían de los ojos.

## Risks / Trade-offs

- [El ala del sombrero de mago o de paja tapa parte de las gafas] → es lo que pasaría de verdad, y se siguen reconociendo.
