# Design

## Context

Rufo son cuatro dibujos SVG con los colores fijos, en dos tamaños, y unas piernas que se dibujan por código al correr.

## Goals / Non-Goals

**Goals:** pelajes nuevos sin duplicar dibujos y sin bordes sucios.

**Non-Goals:** elegir un color libre o colorear por partes.

## Decisions

1. **Un pelaje son dos colores**, cuerpo y pies. El dibujo se recolorea con una transformación lineal de color que lleva el naranja y el marrón de los pies a los nuevos y deja quietos el blanco y la tinta. Al ser lineal, los bordes suavizados salen bien sin tratarlos aparte. Alternativas descartadas: teñir la imagen (mancha la barriga y los ojos) y un SVG por color (dieciséis archivos más).
2. **Las texturas se crean al pedirlas** y se guardan. El nivel pide las cuatro posturas al empezar. El mapa suelta las de los pelajes que Rufo no lleva.
3. **Categoría sin «sin nada»**: el naranja es el primero, gratis y puesto al empezar.

## Risks / Trade-offs

- [Probar los cuatro pelajes seguidos gasta memoria] → son texturas de 400 px que se sueltan al volver al mapa.
