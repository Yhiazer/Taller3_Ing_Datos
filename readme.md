# Red Neuronal - Hat Classifier

- Integrantes
    - Benjamín Urrea, 21202387622
    - Robin Vásquez, 21510410922

## Problemática

En esta red neuronal se enfoca en la clasificación de gorros en las siguientes categorías: `beanie`, `trillby_hat` y `jockey_hat`. Con la finalidad de poder identificar el tipo de gorro que se puede subir a la red neuronal para evaluar el nivel de confianza.

El nivel de confianza establecido para poder identificar correctamente el gorro se encuentra en el umbral del 80% de confianza; cualquier otro tipo de nivel menor de confianza, resultará en un `low confidence` por parte de la red neuronal.

## Ejecutar

Para ejecutar el programa, asegurarse de tener Live Serve en VSCode. La primera vez que se ejecute el modelo, guardarlo en Descargas o Escritorio y subir los archivos de `model_meta.json`, `model.json` y `model.weights.bin` a la carpeta `model`.
    