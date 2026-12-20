/**
 * Language-detection vocabulary: the function words, technical content words and English
 *  loanwords that feed the Spanish-comment score. Data lives apart from the scoring logic so
 *  the detector stays small and the word lists can evolve without touching the decision rules.
 * @file language-data.ts
 */

/** Words that only appear as Spanish function words in comment prose. */
const SPANISH_STOPWORDS = new Set(`
   a al antes aqui aquí asi así aunque cada como cual cuales cualquier cuando
   cuanta cuantas cuanto cuantos de del desde despues después donde el en entre
   eran es esa esas ese eso esos esta estaba estaban estado estamos estan están
   estar estas este esto estos estoy fue fueron habia había habian habían han
   hasta la las los mas más menos mientras mismo misma mismos mismas muy no nos
   otra otras otro otros para pero por porque que quien quienes se ser sera será
   seran serán si sí sido siempre siendo sobre tambien también tiene tienen toda
   todas todos un una unas uno unos
`.trim().split(/\s+/u))

/** English function words used to compare the two language hypotheses. */
const ENGLISH_STOPWORDS = new Set(`
   a about after all also an and any are as at be been before being between by
   can could did do does during each every for from had has have he her here
   his how i if in into is it its just may me might must my no not of on one
   only or our over own per same shall she should so some such than that the
   their them then there these they this those through to too under until us
   very via was we were what when where which while who will with within
   without would you your
`.trim().split(/\s+/u))

/** Spanish technical content words that survive without function words. */
const SPANISH_WORDS = new Set(`
   abre abierto accion acción acciones activo actualiza actualizar advertencia
   agrega agregar alerta almacena almacenar almacenado ambito ámbito anade añade
   anadir añadir aplica aplicar aplicado aplicada archivo archivos argumento
   argumentos arranca arrancar arriba asincrono asíncrono atributo aun aún bajo
   barra bloque bloques boton botón bueno buena busca buscar cabecera cadena
   cadenas caida caída caja cambio cambios camino campo campos cancela cancelar
   carga cargar carpeta caso casos celda celdas cierra cerrar cerrado ciclo
   ciclos clase clases clave claves cliente clientes codigo código coleccion
   colección columna columnas comando comandos compone componer
   comparte compartir compartido compartida completo completa comprime comprimir
   comprueba comprobar conecta conectar conexion conexión configuracion
   configuración conjunto conoce conocer consulta consultar consumir
   contador contenedor contenido contrato contratos controlador convierte
   convertir copia copiar crea crear creado creada cuenta cuerpo dato datos debe
   deben decodifica decodificar defecto deja dejar dentro dependencia
   dependencias derecha desconecta desconectar describir destino
   detalle detalles detecta detectar detiene detener devuelve devolver dialogo
   diálogo dibuja dibujar diferencia directorio directorios disponible elemento
   elementos elimina eliminar emite emitir empieza empezar empuja empujar
   encabezado encuentra encontrar encontrado encontrada encontrados entidad
   entidades entrada entradas envia envía enviar envuelve envolver errores
   escanea escanear escaneo escribe escribir escucha escuchar estado estados
   estructura evento eventos exige exigir extrae extraer fallo fallos familia
   familias fila filas filtra filtrar flujo flujos formatea formatear formulario
   funcion función funciones generar gestiona gestionar grupo grupos
   guarda guardar guia guía hace hacer hacen hacia hijo hijos historial icono
   iconos identificador identificadores idioma imagen imagenes imágenes imprime
   imprimir incluye incluir inicia iniciar inicio inserta insertar inspecciona
   inspeccionar intenta intentar interfaz izquierda lanza lanzar lee leer
   lenguaje letra letras limita limitar limite límite linea línea lineas líneas
   lista listado listar listas llama llamar llega llegar lleva llevar logica
   lógica mapea mapear maneja manejar mapa mapas marca marcar maximo máximo
   mayor mejor menor mensaje mensajes metodo método metodos métodos minimo
   mínimo modo modos modifica modificar monta montar muestra mostrar mueve
   mover mundo navega navegar necesita necesitar negro nodo nodos nombre
   nombres nuevo nueva numero número objeto objetos obtiene obtener ocurre
   ocurrir opcion opción opciones ordena ordenar origen padre padres pagina
   página paginas páginas paneles parametro parámetro parametros parámetros
   parece parecer parte partes pasa pasar paso pasos peticion petición peticiones
   pila pinta pintar plataforma politica política pone poner posible
   primer primera proceso procesa procesar procesado procesada producir
   programa programar propiedad propiedades proteger prueba pruebas
   puede pueden punto puntos queda quedar quita quitar raiz raíz rama ramas
   rango realiza realizar recarga recargar recibe recibir recibido recibida
   recolecta recolectar recorre recorrer recurso recursos rechaza rechazar
   registra registrar registro registros reinicia reiniciar reintenta reintentar
   renderiza renderizar renderizado renderizada respuesta respuestas resto
   resultado resultados resuelve revisa revisar rojo ruta rutas saca
   sacar salida salidas selecciona seleccionar seleccion selección servicio
   servicios sesion sesión sigue seguir servidor siguiente sistema sitio
   solicita solicitar solicitud tabla tablas tamano tamaño tarea tareas texto
   textos tipo tipos titulo título toma tomar tono tonos trabaja trabajar
   transforma transformar traducir trae traer trata tratar unico único
   unica única usa usar usado usada usuario usuarios utiliza utilizar vacio
   vacío valida validar valor valores veces ventana verifica verificar
   versión vista vistas vive vivir vuelve volver zona zonas
`.trim().split(/\s+/u))

/** Common English loanwords whose accents are not Spanish prose. */
const ENGLISH_LOANWORDS = new Set(`
   cafe café cliche cliché decor décor deja déjà facade façade naive naïve
   protégé resume résumé senor señor
`.trim().split(/\s+/u))

export {
  ENGLISH_LOANWORDS,
  ENGLISH_STOPWORDS,
  SPANISH_STOPWORDS,
  SPANISH_WORDS,
}
