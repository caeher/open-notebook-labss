---
title: Resultados de fluorescencia
tags: experimento, fluorescencia, sombra
created: 2026-09-12
estado: preliminar
---
> Datos **ilustrativos**, creados para esta bóveda de ejemplo.

## Fv/Fm a lo largo del día

```chart
{
  "type": "line",
  "title": "Fv/Fm por tratamiento",
  "x": "hora",
  "series": ["Pleno sol", "Sombra 40 %", "Sombra 70 %"],
  "data": [
    { "hora": "06:00", "Pleno sol": 0.81, "Sombra 40 %": 0.82, "Sombra 70 %": 0.82 },
    { "hora": "09:00", "Pleno sol": 0.76, "Sombra 40 %": 0.8, "Sombra 70 %": 0.81 },
    { "hora": "12:00", "Pleno sol": 0.66, "Sombra 40 %": 0.77, "Sombra 70 %": 0.8 },
    { "hora": "15:00", "Pleno sol": 0.7, "Sombra 40 %": 0.78, "Sombra 70 %": 0.8 },
    { "hora": "18:00", "Pleno sol": 0.77, "Sombra 40 %": 0.81, "Sombra 70 %": 0.82 }
  ]
}
```

## Lectura

La caída del mediodía a pleno sol se recupera casi por completo al atardecer, un patrón propio de la [[Fotoinhibición]] dinámica. Apoya la [[Hipótesis de sombra óptima]].

Método: [[Protocolo de fluorescencia]].
