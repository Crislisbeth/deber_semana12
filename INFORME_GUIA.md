# Guía de Informe: Diseño e implementación de un panel multimedia reactivo

Este documento contiene la estructura y el contenido técnico que debes incluir en tu PDF para la entrega de la práctica.

## 1. Enlace al Repositorio
**GitHub/GitLab:** `[INSERTAR_TU_URL_AQUÍ]`
*(Recuerda subir tu carpeta `src` y archivos de configuración a tu repositorio público).*

## 2. Evidencias de Funcionamiento
Te sugiero tomar capturas de los siguientes estados:
1. **Estado Inicial**: Con el mensaje "Esperando archivo..." y el botón de Play en modo pausa.
2. **Carga Exitosa**: Seleccionando un archivo MP3 real donde se vea el nombre del archivo y el visualizador moviéndose.
3. **Manejo de Errores**: Intentando subir un link de YouTube (como el que fallaba antes) para mostrar el banner de error rojo que implementamos.

## 3. Justificación Técnica (VITAL)
*Este es el párrafo de 10 líneas que te pide el profesor. Úsalo como base, pero asegúrate de entenderlo:*

> "La principal ventaja que he notado al usar **Signals** en este ejercicio es la eficiencia de la **reactividad granular**. A diferencia de las variables tradicionales que dependen de `Zone.js` para revisar todo el árbol de componentes en busca de cambios, los Signals notifican a Angular exactamente qué parte de la UI debe actualizarse. Esto es especialmente útil en el reproductor multimedia para sincronizar el contador de tiempo (`currentTime`) y el icono de volumen mediante `computed()`. Al ser valores memoizados, evitamos recálculos innecesarios que ocurrirían con funciones comunes, mejorando drásticamente el rendimiento en dispositivos modestos. Además, los `effects()` nos permiten una sincronización limpia con la API de audio del navegador, manteniendo la arquitectura predecible y libre de efectos secundarios descontrolados."

## 4. Detalles de Implementación (Tips para la defensa)
- **Zoneless**: El proyecto corre sin `Zone.js`, lo que lo hace más ligero.
- **Computed**: Se usa para el formato `MM:SS`, asegurando que el cálculo solo se haga cuando el segundo realmente cambie.
- **Effect**: Se usa para interactuar con `HTMLAudioElement`, ya que es una operación imperativa fuera del flujo de Angular.

**Nombre del archivo para subir:** `Apellido_Nombre_Signals_S11.pdf`
