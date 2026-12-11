---
title: Modelo de Farquhar
tags: concepto, fotosíntesis, modelo
created: 2026-08-08
---
Modelo bioquímico de la [[Fotosíntesis C3]] propuesto por Farquhar, von Caemmerer y Berry [@farquhar1980]. La asimilación neta es el mínimo de dos tasas potenciales:

$$
A_n = \min(A_c, A_j) - R_d
$$

## Limitación por rubisco

$$
A_c = V_{cmax}\,\frac{C_i - \Gamma^*}{C_i + K_c\left(1 + O/K_o\right)}
$$

## Limitación por regeneración de RuBP

$$
A_j = \frac{J}{4}\,\frac{C_i - \Gamma^*}{C_i + 2\Gamma^*}
$$

El valor de $C_i$ depende de la [[Conductancia estomática]]. Para ajustar los parámetros seguimos las recomendaciones de Sharkey y colaboradores [@sharkey2007], con el código de [[Análisis de datos]].
