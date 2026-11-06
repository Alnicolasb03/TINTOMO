/** Textos de interfaz. Español primero; añadir locales replicando esta forma. */
export const es = {
  tabs: {
    home: 'Inicio',
    explore: 'Explorar',
    library: 'Biblioteca',
    community: 'Comunidad',
    profile: 'Perfil',
  },
  demo: 'DEMO · Datos ficticios, sin conexión a catálogo real',
  home: {
    title: 'Qué leer esta noche',
    continueReading: 'Sigues leyendo',
    newInSpain: 'Novedades de ejemplo',
  },
  explore: {
    title: 'Explorar',
    intro: 'La búsqueda real llegará cuando el catálogo esté validado.',
  },
  library: {
    title: 'Biblioteca',
    read: 'Lecturas',
    owned: 'Ejemplares',
    readHint: 'Lo que has leído, tengas o no el ejemplar.',
    ownedHint: 'Lo que tienes en casa, lo hayas leído o no.',
  },
  community: {
    title: 'Comunidad',
    intro: 'Actividad de ejemplo de lectores inventados.',
  },
  profile: {
    title: 'Perfil',
    readCount: 'Lecturas',
    ownedCount: 'Ejemplares',
    listCount: 'Listas',
    note: 'El acceso y las cuentas aún no están disponibles.',
  },
  readingStatus: {
    reading: 'Leyendo',
    finished: 'Leído',
    pending: 'Pendiente',
  },
  format: {
    manga: 'Manga',
    us: 'Cómic americano',
    eu: 'Cómic europeo',
    graphicNovel: 'Novela gráfica',
  },
} as const;

export const strings = es;
