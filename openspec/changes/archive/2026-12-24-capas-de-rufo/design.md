# Design

## Context

Lo que Rufo lleva puesto son imágenes que lo siguen (`FoxWear`), todas por delante de él.

## Goals / Non-Goals

**Goals:** que la capa parezca viva sin coste apreciable en tabletas antiguas.

**Non-Goals:** simular tela.

## Decisions

1. **Una imagen que gira desde el cuello**, detrás de Rufo y de sus piernas. El movimiento es ángulo, ancho y largo. Alternativa descartada: dibujar la tela por código en cada fotograma, que la spec de rendimiento desaconseja.
2. **El vaivén es un estado puro** (`cape-sway.ts`) que se acerca poco a poco a su meta según la velocidad, para que no dé saltos al frenar o girar. Se modifica en el sitio, sin crear objetos.
3. **En los zorros quietos** (mapa, tienda, celebración) la capa cuelga sin moverse.

## Risks / Trade-offs

- [Poca capa a la vista con Rufo de frente] → es más ancha que el cuerpo y asoma por los dos lados.
