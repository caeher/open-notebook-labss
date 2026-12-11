---
title: Curvas de respuesta a la luz
tags: experimento, fotosíntesis
created: 2026-09-20
estado: preliminar
---
> Datos **ilustrativos**, creados para esta bóveda de ejemplo.

Ajustamos una hipérbola no rectangular a la asimilación neta:

$$
A_n = \frac{\phi I + A_{max} - \sqrt{(\phi I + A_{max})^2 - 4\theta\phi I A_{max}}}{2\theta} - R_d
$$

| Tratamiento | Amax (µmol m⁻² s⁻¹) | Rd (µmol m⁻² s⁻¹) |
| ----------- | ------------------- | ----------------- |
| S0          | 9.8                 | 1.1               |
| S40         | 10.4                | 0.8               |
| S70         | 7.2                 | 0.5               |

```chart
{
  "type": "bar",
  "title": "Asimilación máxima por tratamiento",
  "x": "tratamiento",
  "series": ["Amax"],
  "data": [
    { "tratamiento": "S0", "Amax": 9.8 },
    { "tratamiento": "S40", "Amax": 10.4 },
    { "tratamiento": "S70", "Amax": 7.2 }
  ]
}
```

Los valores se interpretan con el [[Modelo de Farquhar]] y se comparan con la [[Hipótesis de sombra óptima]].
