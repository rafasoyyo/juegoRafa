# Design

## Context

La tienda reconstruye la pantalla entera en cada cambio, y `buyHat` compra y pone el gorro en un paso.

## Goals / Non-Goals

**Goals:** que se entienda sin leer qué se puede comprar y que nadie gaste galletas sin querer.

**Non-Goals:** cambiar los precios o el catálogo.

## Decisions

1. **Probar es un estado de la escena** (`trying`), no del perfil: no se guarda, así que salir sin comprar devuelve a Rufo su gorro sin deshacer nada.
2. **También se prueba lo que no alcanza**: ver a Rufo con la corona da un motivo para ahorrar. Alternativa descartada: que tiemble al tocarlo, como antes.
3. **La píldora del precio es la barra de progreso**: un solo dibujo dice cuánto cuesta y cuánto falta, y llena significa «ya puedes». La parte llena la calcula `savedShare`, pura y con prueba.
4. **La compra se guarda antes de la animación**: girar la pantalla o cerrar el juego a mitad no pierde nada. Durante la animación no se atienden toques.

## Risks / Trade-offs

- [Comprar pide dos toques en vez de uno] → el botón es grande, late y sale a los pies de Rufo, que es donde está mirando.
