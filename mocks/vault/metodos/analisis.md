---
title: Análisis de datos
tags: método, código
created: 2026-08-18
lenguajes: Python, R
---
Código compartido del proyecto.

## Parámetros de fluorescencia

```python
import pandas as pd

def parametros(df: pd.DataFrame) -> pd.DataFrame:
    """Calcula Fv/Fm, PhiPSII y NPQ por hoja."""
    return df.assign(
        fv_fm=(df.fm - df.f0) / df.fm,
        phi_psii=(df.fm_luz - df.fs) / df.fm_luz,
        npq=(df.fm - df.fm_luz) / df.fm_luz,
    )
```

## Modelo lineal mixto

```r
library(lme4)

modelo <- lmer(fv_fm ~ sombra + (1 | bloque), data = hojas)
summary(modelo)
```

Alimenta [[Resultados de fluorescencia]] y [[Curvas de respuesta a la luz]]. El diseño de bloques se explica en [[Diseño experimental]].
