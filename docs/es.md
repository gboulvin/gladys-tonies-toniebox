# Tonies (Toniebox)

Lee los datos de tus Tonieboxes y Creative-Tonies desde la nube de Tonies: nivel de batería de cada Toniebox, número de capítulos y tiempo de grabación restante de cada Creative-Tonie.

## Instalación

1. En Gladys, abre **Integraciones** y luego la tienda de integraciones externas.
2. Busca **Tonies (Toniebox)** y haz clic en **Instalar**.
3. Espera a que arranque el contenedor: la integración aparece en la lista.

## Configuración

Abre la pestaña **Configuración** y rellena:

- el **Correo electrónico** y la **Contraseña** de tu cuenta Tonies (mytonies);
- el **Intervalo de actualización**: frecuencia de lectura de la nube (mínimo 60 s, 300 s por defecto);
- el **Umbral de batería baja**: nivel bajo el cual se activa el disparador «Batería de Toniebox baja».

Guarda y usa **Probar la conexión**: la integración indica cuántas Tonieboxes y Creative-Tonies ha encontrado. La integración solo habla con la nube de Tonies (sin conexión local). La contraseña se guarda como secreto y nunca se escribe en los registros.

## Uso

Cada Toniebox se convierte en un dispositivo con una medida de **Batería**. Cada Creative-Tonie se convierte en un dispositivo con **Capítulos** y **Tiempo restante**. Todo es de solo lectura. Añádelos a tus paneles desde la pantalla de dispositivos de Gladys.

Límites: el estado de reproducción y el volumen no los expone la API de la nube de Tonies usada aquí; la batería depende de lo que la nube informe para tu caja.

## Escenas y paneles

- **Disparadores**: _Batería de Toniebox baja_ (se activa una vez al bajar del umbral, variable `battery`) y _Contenido de un Creative-Tonie modificado_ (variables `chapters` y `previous_chapters`).
- **Acción**: _Actualizar los Tonies_ lee la nube de inmediato y devuelve el número de Tonieboxes y Creative-Tonies encontrados.
- **Widget**: _Tonies_ muestra las baterías (en directo), los capítulos y el tiempo libre de cada Creative-Tonie, y un botón de actualización.

## Ayuda

¿Una pregunta o un problema? Pregunta en el [foro de la comunidad Gladys](https://community.gladysassistant.com) o abre una incidencia en el [repositorio de GitHub](https://github.com/gboulvin/gladys-tonies-toniebox/issues). Quita tu contraseña de cualquier registro que compartas.
