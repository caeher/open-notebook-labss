---
title: Diseño experimental
tags: proyecto, método, sombra
created: 2026-08-06
estado: aprobado
---
Bloques completos al azar con tres niveles de sombra y cuatro repeticiones.

## Tratamientos

| Código | Sombra | Plantas por parcela |
| ------ | ------ | ------------------- |
| S0     | 0 %    | 12                  |
| S40    | 40 %   | 12                  |
| S70    | 70 %   | 12                  |

## Modelo estadístico

$$
y_{ij} = \mu + \tau_i + \beta_j + \varepsilon_{ij}, \qquad \varepsilon_{ij} \sim \mathcal{N}(0, \sigma^2)
$$

donde $\tau_i$ es el efecto de la sombra y $\beta_j$ el del bloque.

Los protocolos están en [[Protocolo de fluorescencia]] y [[Extracción de clorofila]]; el análisis, en [[Análisis de datos]].

Volver al mapa: [[Café bajo sombra]].
