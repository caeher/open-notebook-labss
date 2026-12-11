---
title: Café bajo sombra
tags: proyecto, café
created: 2026-08-03
estado: en curso
---
Mapa del proyecto. Estudiamos cómo la sombra modifica la fotosíntesis y la química del grano en *Coffea arabica*.

## Pregunta central

> ¿Qué nivel de sombra protege a la hoja del exceso de luz sin limitar la asimilación de carbono?

La hipótesis de trabajo está en [[Hipótesis de sombra óptima]] y el diseño en [[Diseño experimental]].

## Conceptos

- [[Fotosíntesis C3]] y su límite bioquímico, el [[Modelo de Farquhar]]
- [[Fluorescencia de la clorofila]] como sonda del fotosistema II
- [[Fotoinhibición]] y [[Conductancia estomática]]

## Flujo de trabajo

```mermaid
flowchart LR
  A[Parcelas con sombra] --> B[Medición en hoja]
  B --> C[Fluorescencia]
  B --> D[Intercambio de gases]
  A --> E[Cosecha]
  E --> F[Química del grano]
  C --> G[Análisis en R y Python]
  D --> G
  F --> G
```

## Pendientes

- [x] Definir los tratamientos de sombra
- [x] Calibrar el fluorómetro
- [ ] Repetir las curvas de luz en época seca
- [ ] Redactar los resultados de [[Resultados de fluorescencia]]
