# Documento de Casos de Uso (Especificación de Requerimientos)

## Información del Proyecto

* **Nombre del Proyecto:** \[Nombre del Proyecto\]
* **Módulo / Sistema:** \[Nombre del Módulo o Sistema Principal\]
* **Versión del Documento:** `1.0.0`
* **Fecha:** 2026-11-03
* **Autor / Analista:** \[Nombre del Autor\]

---

## 1. Matriz Resumen de Casos de Uso

| ID | Nombre del Caso de Uso | Actor Principal | Complexidad | Estado |
| :--- | :--- | :--- | :--- | :--- |
| **CU-001** | \[Ej: Autenticar Usuario\] | Usuario Registrado | Baja | Aprobado |
| **CU-002** | \[Ej: Procesar Pago con Tarjeta\] | Cliente | Alta | En Revisión |
| **CU-003** | \[Ej: Generar Reporte Mensual\] | Administrador | Media | Pendiente |

---

## 2. Especificación de Casos de Uso

### CU-001: [Nombre del Caso de Uso 1]

#### 1. Ficha Técnica
| Campo | Descripción |
| :--- | :--- |
| **ID del Caso de Uso** | `CU-001` |
| **Nombre** | [Verbo en infinitivo + Objeto] |
| **Módulo / Sistema** | [Módulo A] |
| **Actor Principal** | [Rol o Tipo de Usuario] |
| **Actores Secundarios** | [Sistemas externos, Pasarela de Pago, BD, etc.] |
| **Descripción** | [Breve explicación del objetivo del Caso de Uso] |
| **Precondiciones** | 1. [Precondición 1]<br>2. [Precondición 2] |
| **Postcondiciones** | 1. [Estado final del sistema si culmina con éxito] |
| **Disparador (Trigger)** | [Evento inicial que desencadena la ejecución] |

#### 2. Flujo Principal (Camino Feliz)
1. El **[Actor]** solicita [realizar una acción en el sistema].
2. El **[Sistema]** valida [los datos o la precondición].
3. El **[Sistema]** solicita [los campos requeridos].
4. El **[Actor]** ingresa [información solicitada] y confirma.
5. El **[Sistema]** procesa [la transacción o registro].
6. El **[Sistema]** guarda [los cambios en la base de datos].
7. El **[Sistema]** muestra [mensaje de confirmación o pantalla resultante].

#### 3. Flujos Alternativos y Excepciones
* **Flujo Alternativo A1: [Nombre de flujo opcional]**
  * *En el paso 3 del flujo principal:*
    1. El **[Actor]** selecciona [opción secundaria].
    2. El **[Sistema]** ejecuta [proceso alternativo].
    3. El flujo retorna al paso [N] del flujo principal.

* **Excepción E1: [Error de datos o falla de sistema]**
  * *En el paso 4 del flujo principal:*
    1. El **[Sistema]** detecta [error / validación fallida].
    2. El **[Sistema]** muestra el mensaje: `"[Mensaje de error]"`
    3. El **[Sistema]** solicita reingresar los datos o aborta la operación.

#### 4. Reglas de Negocio y Consideraciones Técnicas
* **Reglas de Negocio:**
  * **RN-01:** [Descripción de la regla aplicable]
* **Requerimientos No Funcionales:**
  * **Seguridad:** [Cifrado, permisos, etc.]
  * **Rendimiento:** [Tiempos de respuesta requeridos]

---

### CU-002: [Nombre del Caso de Uso 2]

#### 1. Ficha Técnica
| Campo | Descripción |
| :--- | :--- |
| **ID del Caso de Uso** | `CU-002` |
| **Nombre** | [Verbo en infinitivo + Objeto] |
| **Módulo / Sistema** | [Módulo B] |
| **Actor Principal** | [Rol o Tipo de Usuario] |
| **Actores Secundarios** | [Sistemas externos] |
| **Descripción** | [Breve explicación del objetivo del Caso de Uso] |
| **Precondiciones** | 1. [Precondición 1] |
| **Postcondiciones** | 1. [Estado final tras finalización exitosa] |
| **Disparador (Trigger)** | [Evento desencadenante] |

#### 2. Flujo Principal (Camino Feliz)
1. El **[Actor]** solicita [realizar una acción].
2. El **[Sistema]** valida [condición inicial].
3. El **[Sistema]** muestra [interfaz o formulario].
4. El **[Actor]** completa la información y confirma.
5. El **[Sistema]** procesa la solicitud.
6. El **[Sistema]** notifica el resultado exitoso.

#### 3. Flujos Alternativos y Excepciones
* **Excepción E1: [Ej: Cancelación del proceso por el usuario]**
  * *En el paso 4 del flujo principal:*
    1. El **[Actor]** selecciona cancelar.
    2. El **[Sistema]** deshace las acciones previas y cierra la ventana.

#### 4. Reglas de Negocio y Consideraciones Técnicas
* **Reglas de Negocio:**
  * **RN-02:** [Descripción de la regla aplicable]

---

### CU-003: [Nombre del Caso de Uso 3]

#### 1. Ficha Técnica
| Campo | Descripción |
| :--- | :--- |
| **ID del Caso de Uso** | `CU-003` |
| **Nombre** | [Verbo en infinitivo + Objeto] |
| **Módulo / Sistema** | [Módulo C] |
| **Actor Principal** | [Rol o Tipo de Usuario] |
| **Actores Secundarios** | [Servicios externos] |
| **Descripción** | [Breve explicación del objetivo del Caso de Uso] |
| **Precondiciones** | 1. [Precondición 1] |
| **Postcondiciones** | 1. [Estado posterior a la ejecución] |
| **Disparador (Trigger)** | [Evento desencadenante] |

#### 2. Flujo Principal (Camino Feliz)
1. El **[Actor]** inicia el proceso.
2. El **[Sistema]** ejecuta [acción automática o consulta].
3. El **[Sistema]** retorna los resultados solicitados.

#### 3. Flujos Alternativos y Excepciones
* **Excepción E1: [Sin datos devueltos]**
  * 1. El **[Sistema]** notifica que no hay registros disponibles.

---

## 3. Matriz de Trazabilidad y Control de Cambios

### Historial de Revisiones
| Versión | Fecha | Autor | Cambios Realizados |
| :--- | :--- | :--- | :--- |
| **1.0.0** | 2026-11-03 | [Nombre] | Versión inicial de la especificación. |