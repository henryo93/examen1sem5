const express = require('express');
const aplicacion = express();
const PUERTO = process.env.PORT || 3000;

aplicacion.use(express.json());

let libros = [
  {
    id: 1,
    titulo: "El Quijote de la Mancha",
    autor: "Miguel de Cervantes",
    anioPublicacion: 1605,
    estado: "disponible"
  },
  {
    id: 2,
    titulo: "Cien años de soledad",
    autor: "Gabriel García Márquez",
    anioPublicacion: 1967,
    estado: "prestado"
  },
  {
    id: 3,
    titulo: "1984",
    autor: "George Orwell",
    anioPublicacion: 1949,
    estado: "disponible"
  },
  {
    id: 4,
    titulo: "Don Juan Tenorio",
    autor: "José Zorrilla",
    anioPublicacion: 1844,
    estado: "reservado"
  }
];

// Variable para generar ID
let siguienteId = 5;


const estadosValidos = ['disponible', 'prestado', 'reservado', 'daniado'];

//  validar los datos
function validarLibro(libro, esActualizacion = false) {
  const errores = [];

  if (!esActualizacion) {
   
    if (!libro.titulo || typeof libro.titulo !== 'string' || libro.titulo.trim() === '') {
      errores.push('El título es requerido y debe ser un texto válido');
    }
    
    if (!libro.autor || typeof libro.autor !== 'string' || libro.autor.trim() === '') {
      errores.push('El autor es requerido y debe ser un texto válido');
    }
    
    if (!libro.anioPublicacion || typeof libro.anioPublicacion !== 'number' || libro.anioPublicacion < 0) {
      errores.push('El año de publicación es requerido y debe ser un número válido');
    }
    
    if (!libro.estado || typeof libro.estado !== 'string') {
      errores.push('El estado es requerido');
    }
  } else {
   
    if (libro.titulo !== undefined && (typeof libro.titulo !== 'string' || libro.titulo.trim() === '')) {
      errores.push('El título debe ser un texto válido');
    }
    
    if (libro.autor !== undefined && (typeof libro.autor !== 'string' || libro.autor.trim() === '')) {
      errores.push('El autor debe ser un texto válido');
    }
    
    if (libro.anioPublicacion !== undefined && (typeof libro.anioPublicacion !== 'number' || libro.anioPublicacion < 0)) {
      errores.push('El año de publicación debe ser un número válido');
    }
  }


  if (libro.estado !== undefined && !estadosValidos.includes(libro.estado)) {
    errores.push(`El estado debe ser uno de: ${estadosValidos.join(', ')}`);
  }

  return errores;
}

function encontrarLibroPorId(id) {
  return libros.find(libro => libro.id === id);
}


function encontrarIndiceLibroPorId(id) {
  return libros.findIndex(libro => libro.id === id);
}




aplicacion.get('/libros', (solicitud, respuesta) => {
  respuesta.status(200).json({
    exito: true,
    mensaje: 'Libros obtenidos correctamente',
    cantidad: libros.length,
    datos: libros
  });
});


aplicacion.get('/libros/:id', (solicitud, respuesta) => {
  const id = parseInt(solicitud.params.id);
  
  if (isNaN(id)) {
    return respuesta.status(400).json({
      exito: false,
      mensaje: 'El ID debe ser un número válido'
    });
  }

  const libro = encontrarLibroPorId(id);
  
  if (!libro) {
    return respuesta.status(404).json({
      exito: false,
      mensaje: 'Libro no encontrado'
    });
  }

  respuesta.status(200).json({
    exito: true,
    mensaje: 'Libro encontrado',
    datos: libro
  });
});


aplicacion.post('/libros', (solicitud, respuesta) => {
  const datosLibro = solicitud.body;
  
  
  const errores = validarLibro(datosLibro);
  
  if (errores.length > 0) {
    return respuesta.status(400).json({
      exito: false,
      mensaje: 'Error en los datos proporcionados',
      errores: errores
    });
  }

  
  const libroNuevo = {
    id: siguienteId++,
    titulo: datosLibro.titulo.trim(),
    autor: datosLibro.autor.trim(),
    anioPublicacion: datosLibro.anioPublicacion,
    estado: datosLibro.estado
  };

  
  libros.push(libroNuevo);

  respuesta.status(201).json({
    exito: true,
    mensaje: 'Libro registrado exitosamente',
    datos: libroNuevo
  });
});


aplicacion.put('/libros/:id', (solicitud, respuesta) => {
  const id = parseInt(solicitud.params.id);
  
  if (isNaN(id)) {
    return respuesta.status(400).json({
      exito: false,
      mensaje: 'El ID debe ser un número válido'
    });
  }


  const indiceLibro = encontrarIndiceLibroPorId(id);
  
  if (indiceLibro === -1) {
    return respuesta.status(404).json({
      exito: false,
      mensaje: 'Libro no encontrado para actualizar'
    });
  }

  const datosActualizacion = solicitud.body;
  

  const errores = validarLibro(datosActualizacion, true);
  
  if (errores.length > 0) {
    return respuesta.status(400).json({
      exito: false,
      mensaje: 'Error en los datos de actualización',
      errores: errores
    });
  }

  // Actualizar solo los campos enviados
  const libroActual = libros[indiceLibro];
  
  if (datosActualizacion.titulo !== undefined) {
    libroActual.titulo = datosActualizacion.titulo.trim();
  }
  
  if (datosActualizacion.autor !== undefined) {
    libroActual.autor = datosActualizacion.autor.trim();
  }
  
  if (datosActualizacion.anioPublicacion !== undefined) {
    libroActual.anioPublicacion = datosActualizacion.anioPublicacion;
  }
  
  if (datosActualizacion.estado !== undefined) {
    libroActual.estado = datosActualizacion.estado;
  }

  respuesta.status(200).json({
    exito: true,
    mensaje: 'Libro actualizado correctamente',
    datos: libroActual
  });
});

// DELETE 
aplicacion.delete('/libros/:id', (solicitud, respuesta) => {
  const id = parseInt(solicitud.params.id);
  
  if (isNaN(id)) {
    return respuesta.status(400).json({
      exito: false,
      mensaje: 'El ID debe ser un número válido'
    });
  }

  const indiceLibro = encontrarIndiceLibroPorId(id);
  
  if (indiceLibro === -1) {
    return respuesta.status(404).json({
      exito: false,
      mensaje: 'Libro no encontrado para eliminar'
    });
  }

  const libroEliminado = libros.splice(indiceLibro, 1)[0];

  respuesta.status(200).json({
    exito: true,
    mensaje: 'Libro eliminado correctamente',
    datos: libroEliminado
  });
});

aplicacion.use('*', (solicitud, respuesta) => {
  respuesta.status(404).json({
    exito: false,
    mensaje: 'Ruta no encontrada en el servidor'
  });
});


aplicacion.use((error, solicitud, respuesta, siguiente) => {
  console.error('Error del servidor:', error);
  respuesta.status(500).json({
    exito: false,
    mensaje: 'Error interno del servidor'
  });
});

// Iniciar el servidor
aplicacion.listen(PUERTO, () => {
  console.log(`🚀 Servidor de la Biblioteca iniciado correctamente`);
  console.log(`🌐 URL: http://localhost:${PUERTO}`);
  console.log('\n📚 === API DE BIBLIOTECA - EXAMEN 1ER PARCIAL ===');
  console.log('📋 RUTAS DISPONIBLES:');
  console.log('  GET    /libros      → Obtener todos los libros del catálogo');
  console.log('  GET    /libros/:id  → Obtener un libro específico por su ID');
  console.log('  POST   /libros      → Registrar un nuevo libro en el catálogo');
  console.log('  PUT    /libros/:id  → Actualizar información de un libro existente');
  console.log('  DELETE /libros/:id  → Eliminar un libro del catálogo');
  console.log('\n📖 ESTADOS VÁLIDOS PARA LIBROS:');
  console.log('  • disponible  → El libro está disponible para préstamo');
  console.log('  • prestado    → El libro está actualmente prestado');
  console.log('  • reservado   → El libro está reservado para un usuario');
  console.log('  • daniado     → El libro tiene daños y no puede prestarse');
  console.log('\n✨ ¡API lista para usar!');
});

module.exports = aplicacion;