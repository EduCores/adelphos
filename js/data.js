/* ============================================================================
   MODULAR DATA & GEOMETRY HELPERS
   Espejo directo de src/utils/*.ts — listo para importar en React después.
   Rutas relativas ./assets/... para funcionar tanto en file:// como HTTP.
   ============================================================================ */

(function (global) {
  'use strict';

  const PROJECT_PALETTE = {
    teal: '#1E989B',
    tealMid: '#147477',
    tealDeep: '#0E5B5D',
    crimson: '#B3322D',
    crimsonDeep: '#8E221E',
    gold: '#F0A023',
    goldSoft: '#E2BE5D',
    paper: '#F6F2EA',
  };

  /* -------------------- SECTION 1: HEADER & SLIDER -------------------- */
  const SLIDER_CANVAS = { width: 1752, height: 2387 };

  const HERO_SLIDES = [
    {
      id: 'mision-terreno',
      indexLabel: '01',
      kicker: { ES: 'Misión activa en terreno', EN: 'Active field mission' },
      titleLine1: { ES: 'Porque el', EN: 'Because the' },
      titleItalicWord: { ES: 'Mundo', EN: 'World' },
      titleLine2: { ES: 'No puede Esperar', EN: 'Cannot Wait' },
      description: {
        ES: 'Acompañamos con fe y servicio a comunidades vulnerables, llevando fe, amor y esperanza.',
        EN: 'We walk in faith and service alongside vulnerable communities, bringing faith, love, and hope.',
      },
      calloutTitle: { ES: 'Ayuda Directa', EN: 'Direct Relief' },
      calloutSub: { ES: '100% en terreno', EN: '100% on the ground' },
      cardTitle: { ES: 'Misión Viva', EN: 'Living Mission' },
      cardSub: {
        ES: 'Llevando el Evangelio donde más se necesita',
        ES_SHORT: 'Palabra y servicio',
        EN: 'Bringing the Gospel where it matters most',
      },
      thumbSrc: './img/slider1.webp',
      thumbAlt: 'Equipo misionero compartiendo la Palabra de Dios en terreno',
      bgTransform: 'none',
    },
    {
      id: 'salud-movil',
      indexLabel: '02',
      kicker: { ES: 'Envío de obreros y discipulado', EN: 'Sending workers & discipleship' },
      titleLine1: { ES: 'Palabra', EN: 'Living' },
      titleItalicWord: { ES: 'Viva', EN: 'Word' },
      titleLine2: { ES: 'para Las Naciones', EN: 'for All Nations' },
      description: {
        ES: 'Equipamos y sostenemos a misioneros que predican el Evangelio e iglesias locales.',
        EN: 'Equipping and supporting missionaries who preach the Gospel, and local churches.',
      },
      calloutTitle: { ES: 'Obra Misionera', EN: 'Mission Outreach' },
      calloutSub: { ES: 'En 3 continentes', EN: 'Across 3 continents' },
      cardTitle: { ES: 'Evangelismo', EN: 'Evangelism' },
      cardSub: {
        ES: 'Predicación y discipulado en zonas rurales',
        EN: 'Preaching and discipleship in rural areas',
      },
      thumbSrc: './img/slider2.webp',
      thumbAlt: 'Misioneros en campaña evangelística comunitaria',
      bgTransform: 'none',
    },
  ];

  const HEADER_NAV_ITEMS = [
    { id: 'home', label: { ES: 'Inicio', EN: 'Home' }, href: '#header-slider' },
    { id: 'nosotros', label: { ES: 'Nosotros', EN: 'About' }, href: '#testimonios' },
    { id: 'programas', label: { ES: 'Programas', EN: 'Programs' }, href: '#causas' },
    { id: 'causas', label: { ES: 'Misiones', EN: 'Missions' }, href: '#blog' },
    { id: 'galeria', label: { ES: 'Galería', EN: 'Gallery' }, href: '#gallery-section' },
    { id: 'contacto', label: { ES: 'Contacto', EN: 'Contact' }, href: '#contacto-form' },
  ];

  const HERO_FEATURE_ITEMS = [
    { id: 'durable', title: { ES: 'Fe y Servicio', EN: 'Faith & Service' }, sub: { ES: 'Presencia real', EN: 'Real presence' } },
    { id: 'lightweight', title: { ES: 'Ayuda Directa', EN: 'Direct Relief' }, sub: { ES: 'Sin intermediarios', EN: 'Zero middlemen' } },
    { id: 'terrain', title: { ES: 'Alcance Global', EN: 'Global Reach' }, sub: { ES: '3 continentes', EN: '3 continents' } },
  ];

  const SLIDER_DECODED_LAYERS = [
    { id: 'header-nav', label: 'Header Navigation', tech: 'SVG Logo + 5 Nav Links + Lang/Search', rect: { x: 24, y: 10, width: 688, height: 34 }, accentColor: PROJECT_PALETTE.tealDeep },
    { id: 'hero-copy', label: 'Mixed Serif/Sans Headline', tech: 'Outfit + Playfair Display Italic', rect: { x: 34, y: 78, width: 306, height: 156 }, accentColor: PROJECT_PALETTE.teal },
    { id: 'cta-glass', label: 'Primary & Video Glass CTAs', tech: '5560 Liquid Glass Buttons', rect: { x: 34, y: 242, width: 196, height: 40 }, accentColor: PROJECT_PALETTE.crimson },
    { id: 'spec-callout', label: 'Material Callout + Leader', tech: '5560 Glass Card + SVG Dotted Path', rect: { x: 512, y: 78, width: 168, height: 48 }, accentColor: PROJECT_PALETTE.gold },
    { id: 'ring-360', label: '360° Interactive Viewer', tech: 'SVG Arc + Interactive Rotation', rect: { x: 630, y: 218, width: 68, height: 68 }, accentColor: PROJECT_PALETTE.teal },
    { id: 'slider-card', label: 'Interactive Slide Switcher', tech: 'Frosted Glass Carousel Controls', rect: { x: 576, y: 378, width: 148, height: 68 }, accentColor: PROJECT_PALETTE.crimson },
  ];

  /* -------------------- SECTION 2: CAMPAIGN POSTER -------------------- */
  const POSTER_CANVAS = { width: 736, height: 920 };

  const DECODED_LAYERS = [
    { id: 'top-hero', label: 'Top Hero & Golden Swoosh', tech: 'Alpha PNG + SVG Curve', rect: { x: 0, y: 0, width: 736, height: 325 }, accentColor: '#D5A71D' },
    { id: 'brand-logo', label: 'Brand Mark', tech: 'Inline Vector SVG', rect: { x: 44, y: 34, width: 92, height: 68 }, accentColor: '#2F5E2B' },
    { id: 'social-glass', label: 'Social Handle CTA', tech: '5560 Liquid Glass Button', rect: { x: 512, y: 38, width: 186, height: 42 }, accentColor: '#2563EB' },
    { id: 'typography', label: 'Headline & Body Copy', tech: 'HTML + Outfit / Plus Jakarta', rect: { x: 70, y: 322, width: 256, height: 234 }, accentColor: '#2F5E2B' },
    { id: 'basket-cutout', label: 'Pop-Out Produce Basket', tech: 'Alpha Cutout + CSS Shadow', rect: { x: 335, y: 305, width: 320, height: 216 }, accentColor: '#B45309' },
    { id: 'contact-glass', label: 'Enquiry & Phone Controls', tech: '5560 Liquid Glass Buttons', rect: { x: 360, y: 536, width: 306, height: 74 }, accentColor: '#CA8A04' },
    { id: 'bottom-family', label: 'Curved Family Scene', tech: 'Pop-Out Alpha Cutout', rect: { x: 0, y: 595, width: 736, height: 325 }, accentColor: '#15803D' },
  ];

  const PHONE_NUMBERS = [
    { id: 'primary', display: '+234 802 121 6211', tel: '+2348021216211' },
    { id: 'secondary', display: '+234 911 222 0101', tel: '+2349112220101' },
  ];

  const SOCIAL_HANDLE = 'adelphos_cl';

  /* -------------------- SECTION 3: GALLERY CAROUSEL -------------------- */
  const GALLERY_CANVAS = { width: 800, height: 348 };

  const GALLERY_REGIONS = [
    { id: 'all', label: 'Todas', subtitle: 'Fotografías reales de nuestras misiones y encuentros en Perú, Chile y Cuba' },
    { id: 'peru', label: 'Perú · Amazonas', subtitle: 'Misiones fluviales, enseñanza infantil y comunidades ribereñas en Caballo Cocha e Iquitos' },
    { id: 'chile', label: 'Chile', subtitle: 'Conferencia de Pastores, Ministerio Carcelario en Santiago y reconocimientos ministeriales' },
    { id: 'cuba', label: 'Cuba', subtitle: 'Reuniones comunitarias, bautismos de fe y apoyo a iglesias locales en Cuba' },
  ];

  const CAROUSEL_SLOTS = [
    { offset: -2, rect: { x: -58, y: 77, width: 154, height: 193 }, zIndex: 10, radiusCqw: 1.5, shadowClass: 'shadow-[0_14px_28px_-12px_rgba(14,40,42,0.34)]' },
    { offset: -1, rect: { x: 96, y: 44, width: 207, height: 259 }, zIndex: 20, radiusCqw: 1.85, shadowClass: 'shadow-[0_22px_42px_-14px_rgba(14,40,42,0.34)]' },
    { offset: 0, rect: { x: 270, y: 11, width: 260, height: 326 }, zIndex: 30, radiusCqw: 2.15, shadowClass: 'shadow-[0_32px_58px_-16px_rgba(12,34,36,0.46)]' },
    { offset: 1, rect: { x: 497, y: 44, width: 207, height: 259 }, zIndex: 20, radiusCqw: 1.85, shadowClass: 'shadow-[0_22px_42px_-14px_rgba(14,40,42,0.34)]' },
    { offset: 2, rect: { x: 704, y: 77, width: 154, height: 193 }, zIndex: 10, radiusCqw: 1.5, shadowClass: 'shadow-[0_14px_28px_-12px_rgba(14,40,42,0.34)]' },
  ];

  const GLOBAL_GALLERY_ITEMS = [
    { id: 'gal-peru-caballo-ensenanza', title: 'Enseñanza en Caballo Cocha', location: 'Caballo Cocha, Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-caballo-ensenanza.webp', alt: 'Misionero compartiendo enseñanza bíblica al aire libre con niños y familias amazónicas en Caballo Cocha, Perú', objectPosition: '50% 35%', caption: 'Enseñanza bíblica y comunión al aire libre junto a niños y familias ribereñas del Amazonas.', date: 'Abril 2026' },
    { id: 'gal-cuba-reunion-comunidad', title: 'Encuentro Comunitario en Cuba', location: 'Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/gal-cuba-reunion-comunidad.webp', alt: 'Reunión comunitaria y predicación bajo la sombra de los árboles durante misión de Adelphos en Cuba', objectPosition: '50% 48%', caption: 'Misioneros de Adelphos compartiendo el Evangelio en reunión comunitaria al aire libre en Cuba.', date: 'Septiembre 2026' },
    { id: 'gal-chile-conferencia-salon', title: 'Conferencia para Pastores 2026', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-conferencia-salon.webp', alt: 'Pastores y líderes reunidos en mesas durante la Conferencia para Pastores de Adelphos en Chile', objectPosition: '50% 35%', caption: 'Pastores y líderes reunidos para comunión, enseñanza y visión misionera en la Conferencia Adelphos.', date: 'Julio 2026' },
    { id: 'gal-peru-amazonas-lancha', title: 'Llegada por el Río Amazonas', location: 'Río Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-amazonas-lancha.webp', alt: 'Misioneros llegando en lancha de madera frente a viviendas palafíticas en el Amazonas, Perú', objectPosition: '50% 45%', caption: 'Travesía fluvial en lancha de madera para visitar comunidades ribereñas del Amazonas peruano.', date: 'Abril 2026' },
    { id: 'gal-chile-ministerio-carcelario', title: 'Ministerio Carcelario en Santiago', location: 'Santiago · Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-ministerio-carcelario.webp', alt: 'Equipo de capellanes del Ministerio Carcelario de Adelphos con chalecos azules frente a recinto en Santiago de Chile', objectPosition: '50% 32%', caption: 'Equipo de capellanes sirviendo, visitando y predicando en el ministerio carcelario de Santiago.', date: 'Junio 2026' },
    { id: 'gal-peru-iquitos-ninos', title: 'Alcance Infantil en Iquitos', location: 'Iquitos · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-iquitos-ninos.webp', alt: 'Niños y jóvenes escuchando enseñanza en salón del ministerio de Adelphos en Iquitos, Perú', objectPosition: '50% 42%', caption: 'Actividades educativas y discipulado junto a niños y jóvenes en Iquitos, Perú.', date: 'Junio 2026' },
    { id: 'gal-peru-caballo-comunidad', title: 'Comunidad de Caballo Cocha', location: 'Caballo Cocha · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-caballo-comunidad.webp', alt: 'Foto grupal de misioneros de Adelphos junto a niños y familias locales en Caballo Cocha, Perú', objectPosition: '50% 35%', caption: 'Misioneros y familias locales reunidos durante la conferencia en Caballo Cocha, Amazonas.', date: 'Abril 2026' },
    { id: 'gal-chile-reconocimiento-pastoral', title: 'Reconocimiento Pastoral', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-reconocimiento-pastoral.webp', alt: 'Reconocimiento al pastor Nelson Morales y su esposa Rebeca Fredes por su trayectoria ministerial', objectPosition: '50% 45%', caption: 'Homenaje al pastor Nelson Morales y su esposa Rebeca Fredes por toda una vida de servicio al Señor.', date: 'Agosto 2026' },
    { id: 'gal-peru-iquitos-grupo', title: 'Niñez y Juventud en Iquitos', location: 'Iquitos · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-iquitos-grupo.webp', alt: 'Grupo de niños y jóvenes junto a misioneros en Iquitos, Perú', objectPosition: '50% 38%', caption: 'Encuentro con la niñez y juventud en la obra de Richard Meléndez en Iquitos.', date: 'Junio 2026' },
    { id: 'gal-chile-conferencia-zampona', title: 'Comunión en Conferencia', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-conferencia-zampona.webp', alt: 'Pastores sonriendo junto a una zampoña andina en la Conferencia de Adelphos en Chile', objectPosition: '50% 35%', caption: 'Tiempos de hermandad y alegría entre pastores durante la Conferencia Adelphos 2026.', date: 'Julio 2026' },
    { id: 'gal-peru-travesia-rio', title: 'Equipo Rumbo a la Selva', location: 'Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-travesia-rio.webp', alt: 'Cuatro misioneros de Adelphos viajando en embarcación fluvial hacia Caballo Cocha, Perú', objectPosition: '50% 40%', caption: 'Equipo de misioneros viajando por río hacia la conferencia en Caballo Cocha, Perú.', date: 'Abril 2026' },
    { id: 'gal-peru-amazonas-barco', title: 'Misión Fluvial Amazonas', location: 'Río Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-amazonas-barco.webp', alt: 'Cuatro hombres sonriendo a bordo de embarcación en el río Amazonas durante misión en Perú', objectPosition: '50% 30%', caption: 'Viaje misionero por el río Amazonas compartiendo la Palabra en aldeas ribereñas.', date: 'Marzo 2025' },
  ];

  const REGIONAL_GALLERY_DECKS = {
    peru: [
      { id: 'peru-caballo-ensenanza', title: 'Enseñanza en Caballo Cocha', location: 'Caballo Cocha, Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-caballo-ensenanza.webp', alt: 'Misionero enseñando al aire libre a niños y familias en Caballo Cocha, Perú', objectPosition: '50% 35%', caption: 'Enseñanza bíblica y comunión al aire libre junto a niños y familias ribereñas.', date: 'Abril 2026' },
      { id: 'peru-amazonas-lancha', title: 'Llegada por el Río Amazonas', location: 'Río Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-amazonas-lancha.webp', alt: 'Llegada en lancha de madera junto a casas palafíticas en el Amazonas, Perú', objectPosition: '50% 45%', caption: 'Acceso en lancha hacia comunidades ribereñas del Amazonas peruano.', date: 'Abril 2026' },
      { id: 'peru-caballo-comunidad', title: 'Comunidad de Caballo Cocha', location: 'Caballo Cocha · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-caballo-comunidad.webp', alt: 'Misioneros y familias locales reunidos en Caballo Cocha, Perú', objectPosition: '50% 35%', caption: 'Familias y niños reunidos junto al equipo misionero en el Amazonas.', date: 'Abril 2026' },
      { id: 'peru-iquitos-ninos', title: 'Alcance Infantil en Iquitos', location: 'Iquitos · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-iquitos-ninos.webp', alt: 'Niños y jóvenes reunidos en clase en Iquitos, Perú', objectPosition: '50% 42%', caption: 'Actividades y discipulado con niños y jóvenes en Iquitos.', date: 'Junio 2026' },
      { id: 'peru-iquitos-grupo', title: 'Niñez y Juventud en Iquitos', location: 'Iquitos · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-iquitos-grupo.webp', alt: 'Foto grupal del ministerio con niños y jóvenes en Iquitos, Perú', objectPosition: '50% 38%', caption: 'Encuentro comunitario en la obra de Richard Meléndez en Iquitos.', date: 'Junio 2026' },
      { id: 'peru-travesia-rio', title: 'Equipo Rumbo a la Selva', location: 'Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-travesia-rio.webp', alt: 'Misioneros viajando en embarcación fluvial hacia Caballo Cocha, Perú', objectPosition: '50% 40%', caption: 'Traslado fluvial rumbo a las jornadas en Caballo Cocha.', date: 'Abril 2026' },
      { id: 'peru-amazonas-barco', title: 'Misión Fluvial Amazonas', location: 'Río Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-amazonas-barco.webp', alt: 'Cuatro integrantes del equipo misionero en bote por el Amazonas', objectPosition: '50% 30%', caption: 'Equipo en terreno recorriendo el río Amazonas en misión.', date: 'Marzo 2025' },
      { id: 'peru-embarque-amazonas', title: 'Embarque hacia el Amazonas', location: 'Río Amazonas · Perú', region: 'peru', regionLabel: 'Perú', image: './img/real/gal-peru-embarque-amazonas.webp', alt: 'Equipo misionero abordando ferry fluvial en el Amazonas, Perú', objectPosition: '50% 35%', caption: 'Equipo misionero abordando la embarcación rumbo a las comunidades.', date: 'Marzo 2025' },
    ],
    chile: [
      { id: 'chile-conferencia-salon', title: 'Conferencia para Pastores 2026', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-conferencia-salon.webp', alt: 'Pastores reunidos en salón durante la Conferencia para Pastores de Adelphos', objectPosition: '50% 35%', caption: 'Pastores y líderes compartiendo enseñanza y visión misionera en Chile.', date: 'Julio 2026' },
      { id: 'chile-ministerio-carcelario', title: 'Ministerio Carcelario en Santiago', location: 'Santiago · Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-ministerio-carcelario.webp', alt: 'Equipo de capellanes del Ministerio Carcelario en Santiago de Chile', objectPosition: '50% 32%', caption: 'Capellanes llevando el Evangelio y acompañamiento en Santiago.', date: 'Junio 2026' },
      { id: 'chile-reconocimiento-pastoral', title: 'Reconocimiento Pastoral', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-reconocimiento-pastoral.webp', alt: 'Homenaje al pastor Nelson Morales y su esposa Rebeca Fredes', objectPosition: '50% 45%', caption: 'Gratitud al pastor Nelson Morales y su esposa Rebeca Fredes por su servicio.', date: 'Agosto 2026' },
      { id: 'chile-conferencia-zampona', title: 'Comunión en Conferencia', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/gal-chile-conferencia-zampona.webp', alt: 'Pastores compartiendo en mesa junto a zampoña en la Conferencia de Chile', objectPosition: '50% 35%', caption: 'Momentos de hermandad en la Conferencia de Pastores 2026.', date: 'Julio 2026' },
      { id: 'chile-conferencia-mesa', title: 'Mesa de Comunión Pastoral', location: 'Chile', region: 'chile', regionLabel: 'Chile', image: './img/real/noticia-conferencia-pastores-chile-1.webp', alt: 'Pastores conversando en mesa durante conferencia de Adelphos en Chile', objectPosition: '50% 35%', caption: 'Encuentro y unidad entre pastores locales fortaleciendo la obra.', date: 'Diciembre 2026' },
    ],
    cuba: [
      { id: 'cuba-reunion-comunidad', title: 'Encuentro Comunitario en Cuba', location: 'Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/gal-cuba-reunion-comunidad.webp', alt: 'Reunión al aire libre bajo árboles con misioneros en Cuba', objectPosition: '50% 48%', caption: 'Predicación y encuentro comunitario junto a familias cubanas.', date: 'Septiembre 2026' },
      { id: 'cuba-manzanillo-bautismos', title: 'Bautismos en Manzanillo', location: 'Manzanillo · Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/cronica-cuba-manzanillo-1.webp', alt: 'Bautismos en el mar en Manzanillo, Cuba oriental', objectPosition: '50% 35%', caption: 'Nuevos creyentes bautizándose en Manzanillo, Cuba oriental.', date: 'Diciembre 2026' },
      { id: 'cuba-manzanillo-costa', title: 'Iglesia en la Costa', location: 'Manzanillo · Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/cronica-cuba-manzanillo-2.webp', alt: 'Hermanos y nuevos creyentes reunidos en la costa de Manzanillo, Cuba', objectPosition: '50% 42%', caption: 'Alegría y comunión junto a los hermanos en Cuba oriental.', date: 'Diciembre 2026' },
      { id: 'cuba-pastor-juan-portada', title: 'Pastor Juan y su Esposa', location: 'Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/cronica-bautismos-pastor-juan-portada.webp', alt: 'Pastor Juan y su esposa en iglesia en Cuba', objectPosition: '50% 20%', caption: 'Servicio pastoral fiel sosteniendo la iglesia local en Cuba.', date: 'Diciembre 2026' },
      { id: 'cuba-pastor-juan-bautismo', title: 'Bautismos de Fe en la Iglesia', location: 'Cuba', region: 'cuba', regionLabel: 'Cuba', image: './img/real/cronica-bautismos-pastor-juan-1.webp', alt: 'Bautismo en tambor realizado por el pastor Juan en Cuba', objectPosition: '50% 35%', caption: '15 personas recibieron a Cristo y fueron bautizadas en medio de la necesidad.', date: 'Diciembre 2026' },
    ],
  };

  const GALLERY_DECODED_LAYERS = [
    { id: 'gallery-header', label: 'Editorial Title Block', tech: 'HTML Typography · Eyebrow + Display + Subtitle', rect: { x: 220, y: 76, width: 360, height: 98 } },
    { id: 'gallery-filters', label: 'Region Filter Row + Ver Más', tech: '5560 Liquid Glass Tabs · 4 Regions + Action CTA', rect: { x: 64, y: 210, width: 672, height: 42 } },
    { id: 'gallery-slot-center', label: 'Hero Active Center Card', tech: 'Tier-1 Elevated Photo Card (z-30 · 260×326)', rect: { x: 270, y: 278, width: 260, height: 326 } },
    { id: 'gallery-slot-mid', label: 'Mid-Tier Overlapping Cards', tech: 'Tier-2 Symmetric Side Cards (z-20 · 207×259)', rect: { x: 96, y: 311, width: 608, height: 259 } },
    { id: 'gallery-slot-far', label: 'Edge Bleed Wing Cards', tech: 'Tier-3 Bleed Cards (z-10 · 154×193)', rect: { x: 0, y: 344, width: 800, height: 193 } },
    { id: 'gallery-arrows', label: 'Prev / Next Circular Controls', tech: '5560 Liquid Glass Circular Arrow Buttons', rect: { x: 356, y: 630, width: 88, height: 42 } },
  ];

  /* -------------------- SECTION 4: FOOTER -------------------- */
  const FOOTER_CANVAS = { width: 733, height: 1059 };

  const MOTHER_TRAITS = [
    {
      id: 'nurturing',
      label: { ES: 'Protectora', EN: 'Nurturing' },
      caption: {
        ES: 'Calidez y paciencia que sostienen a cada generación.',
        EN: 'Warmth and patience that shape every generation.',
      },
      glassVariant: 'crimson-gold',
    },
    {
      id: 'selfless',
      label: { ES: 'Generosa', EN: 'Selfless' },
      caption: {
        ES: 'Entrega diaria silenciosa nacida del amor y la fe.',
        EN: 'Quiet daily sacrifice given freely with love.',
      },
      glassVariant: 'teal',
    },
    {
      id: 'resilient',
      label: { ES: 'Resiliente', EN: 'Resilient' },
      caption: {
        ES: 'Fortaleza inquebrantable que impulsa a cada familia.',
        EN: 'Unshakeable grace carrying families forward.',
      },
      glassVariant: 'teal-bright',
    },
  ];

  const FOOTER_SHOWCASE_PHONE = '+234 (0) 915 603 1209';

  const FOOTER_DECODED_LAYERS = [
    { id: 'paper-fold', label: 'Sculpted Diagonal Paper', tech: 'CSS Polygon Clip-Path + Grain', rect: { x: 0, y: 78, width: 733, height: 567 }, accentColor: PROJECT_PALETTE.gold },
    { id: 'mother-cutout', label: 'Pop-Out Mother & Baby', tech: 'Alpha Cutout + CSS Ground Shadow', rect: { x: 248, y: 24, width: 268, height: 542 }, accentColor: PROJECT_PALETTE.teal },
    { id: 'editorial-tribute', label: 'Tribute Copy & Date Emblem', tech: 'HTML + Project Crimson/Gold Badge', rect: { x: 80, y: 294, width: 238, height: 170 }, accentColor: PROJECT_PALETTE.crimson },
    { id: 'trait-glass-stack', label: 'Trait 5560 Glass Buttons', tech: '5560 Liquid Glass (Project Palette)', rect: { x: 514, y: 295, width: 152, height: 168 }, accentColor: PROJECT_PALETTE.teal },
    { id: 'footer-grid', label: '5-Column Teal Footer', tech: 'CSS Grid + Project Deep Teal', rect: { x: 0, y: 645, width: 733, height: 292 }, accentColor: PROJECT_PALETTE.tealDeep },
    { id: 'footer-wordmark', label: 'Tonal Display Wordmark', tech: 'Outfit ExtraBold Bleed Lockup', rect: { x: 18, y: 928, width: 697, height: 131 }, accentColor: PROJECT_PALETTE.gold },
  ];

  const BASKET_TIERS = [
    {
      id: 'family-weekly',
      label: { ES: 'Sostenimiento Misionero', EN: 'Missionary Support' },
      detail: { ES: 'Sostenimiento mensual de misioneros en terreno', EN: 'Monthly support for missionaries on the field' },
    },
    {
      id: 'harvest-plus',
      label: { ES: 'Envío de Biblias', EN: 'Bible Distribution' },
      detail: { ES: 'Entrega de Escrituras y material de discipulado', EN: 'Scriptures and discipleship materials for new believers' },
    },
    {
      id: 'bulk-wholesale',
      label: { ES: 'Capacitación Pastoral', EN: 'Pastoral Training' },
      detail: { ES: 'Formación bíblica para 1 líder o pastor local', EN: 'Biblical training for 1 local leader or pastor' },
    },
  ];

  const CURRENT_YEAR = new Date().getFullYear();

  const I18N = {
    ES: {
      'header.donate': 'Donar',
      'slider.video.spotlight': 'Testimonio en Terreno · 2 min',
      'slider.video.title': 'Adelphos: Misión y Servicio en Terreno',
      'slider.video.desc': 'Conoce cómo nuestros equipos misioneros llevan la Palabra de Dios, discipulado y plantación de iglesias a comunidades en Latinoamérica, África y Oriente.',
      'slider.video.close': 'Cerrar',
      'slider.video.cta': 'Apoyar Misión',
      'slider.bar.label': 'Inicio & Slider',
      'slider.bar.status': 'Carrusel interactivo de misión en 3 etapas',
      'slider.bar.compare': 'Comparar Original',
      'slider.bar.inspect': 'Inspeccionar Capas',
      'poster.h1.1': 'Porque',
      'poster.h1.2': 'Las Familias',
      'poster.h1.3': 'Merecen',
      'poster.h1.4': 'Algo Mejor!',
      'poster.desc': 'Acompañamos con fe y servicio a comunidades vulnerables, llevando la Palabra de Dios y esperanza.',
      'poster.enq': 'Más info.',
      'poster.social.follow': 'Síguenos en @adelphos_cl (X e Instagram)',
      'poster.social.copy': 'Copiar usuario',
      'poster.bar.eyebrow': 'Sección 02',
      'poster.bar.title': 'Campaña Misionera',
      'poster.bar.desc': 'Composición visual con botones liquid crystal glass para nuestra labor humanitaria.',
      'poster.bar.cta': 'Donar / Consultar',
      'poster.bar.compare': 'Comparar Original',
      'poster.bar.inspect': 'Inspeccionar Capas',
      'causes.eyebrow': 'CAUSAS URGENTES 2026',
      'causes.title': 'Acciones reales. Impacto real.',
      'causes.intro': 'Próximas misiones por realizar: estamos recaudando fondos para financiar cada viaje, equipo médico y ayuda directa en Latinoamérica, África y Medio Oriente.',
      'causes.tab.all': 'Todas',
      'causes.tab.latam': 'Latinoamérica',
      'causes.tab.africa': 'África',
      'causes.tab.oriente': 'Oriente',
      'causes.c1.pill': 'Próxima Misión · Oriente',
      'causes.c1.title': 'Envío de Misioneros a Oriente',
      'causes.c1.desc': 'Sostenimiento de familias misioneras, discipulado y predicación de la Palabra de Dios en Líbano, Jordania y Nepal.',
      'causes.c2.pill': 'Próxima Misión · África',
      'causes.c2.title': 'Plantación de Iglesias en África',
      'causes.c2.desc': 'Envío de obreros, capacitación pastoral y entrega de Biblias en comunidades de Liberia, Kenia y Ghana.',
      'causes.c3.pill': 'Próxima Misión · Latinoamérica',
      'causes.c3.title': 'Misión Evangelística Andina 2026',
      'causes.c3.desc': 'Predicación del Evangelio, discipulado juvenil y apoyo a iglesias rurales en Chile, Perú y Bolivia.',
      'causes.raised': 'Recaudado',
      'causes.goal': 'Meta',
      'causes.donate': 'Apoyar esta misión',
      'gallery.eyebrow': 'GALERÍA',
      'gallery.title': 'Diario Visual',
      'gallery.intro': 'Explora el mundo a través de nuestra lente: aventuras y misiones en fotografías y videos',
      'gallery.tab.all': 'Todas',
      'gallery.tab.peru': 'Perú · Amazonas',
      'gallery.tab.chile': 'Chile',
      'gallery.tab.cuba': 'Cuba',
      'gallery.more': 'Ver Más',
      'gallery.bar.label': 'Sección 04 · Galería Fotográfica',
      'gallery.bar.status': 'Carrusel escalonado 3D decodificado con filtros por región',
      'footer.tribute': 'aqui va texto',
      'footer.tribute.bold': '',
      'footer.col.1': 'Organización',
      'footer.col.2': 'Misiones',
      'footer.col.3': 'Historias',
      'footer.col.4': 'Participa',
      'footer.col.5': 'Contacto',
      'footer.hq': 'Adelphos ONG Misionera · Santiago, Chile y Misiones Globales.',
      'footer.copy': '© ' + CURRENT_YEAR + ' Adelphos. Todos los derechos reservados.',
      'footer.bar.eyebrow': 'Sección 05',
      'footer.bar.title': 'Editorial y Pie de Página',
      'footer.bar.desc': 'Sección institucional con paleta teal, carmesí y dorado y botones liquid glass.',
      'modal.title': 'Apoya Nuestra Misión',
      'modal.subtitle': 'Registra tu aporte o consulta para acompañar a familias en terreno.',
      'modal.name.label': 'Nombre completo',
      'modal.contact.label': 'Teléfono o correo electrónico',
      'modal.tier.legend': 'Opción de aporte misionero',
      'modal.notes.label': 'Notas o causa de interés (opcional)',
      'modal.cancel': 'Cancelar',
      'modal.submit': 'Enviar Solicitud',
      'modal.success.title': '¡Solicitud Recibida!',
      'modal.success.done': 'Listo',
      'chat.trigger': 'Asistente',
      'chat.title': 'Asistente Adelphos',
      'chat.subtitle': 'Guía de misiones y búsqueda',
      'chat.welcome': '¡Hola! Soy el asistente de Adelphos. Pregúntame sobre causas, donaciones o cómo encontrar una misión.',
      'chat.send': 'Enviar',
      'donate.eyebrow': 'NUESTRO TRABAJO EN VIDEO',
      'donate.title': 'Cada aporte se convierte en vida y oportunidad',
      'donate.intro': 'Tu generosidad sostiene programas activos en Latinoamérica, África y Oriente',
      'donate.impact.badge': 'Tu impacto estimado',
      'donate.card.eyebrow': 'Dona ahora',
      'donate.card.title': 'Haz tu donación',
      'donate.card.desc': 'Tu generosidad sostiene programas activos en Latinoamérica, África y Oriente.',
      'donate.notice': 'Modo de prueba activo: puedes probar el formulario sin que se realice ningún cobro real.',
      'donate.chip.other': 'Otro',
      'donate.submit': 'Confirmar donación',
      'donate.again': 'Hacer otra donación',
    },
    EN: {
      'header.donate': 'Donate',
      'slider.video.spotlight': 'Field Testimony · 2 min',
      'slider.video.title': 'Adelphos: Mission & Field Service',
      'slider.video.desc': 'See how our missionary teams bring food, mobile clinics, and education to communities across Latin America, Africa, and the East.',
      'slider.video.close': 'Close',
      'slider.video.cta': 'Support Mission',
      'slider.bar.label': 'Home & Slider',
      'slider.bar.status': 'Interactive 3-slide mission carousel',
      'slider.bar.compare': 'Compare Original',
      'slider.bar.inspect': 'Inspect Layers',
      'poster.h1.1': 'Because',
      'poster.h1.2': 'Families',
      'poster.h1.3': 'Deserve',
      'poster.h1.4': 'Better!',
      'poster.desc': 'We serve vulnerable communities with faith and care, bringing food, health, and education.',
      'poster.enq': 'More info.',
      'poster.social.follow': 'Follow @adelphos_cl on X & Instagram',
      'poster.social.copy': 'Copy Handle',
      'poster.bar.eyebrow': 'Section 02',
      'poster.bar.title': 'Mission Campaign Layout',
      'poster.bar.desc': 'Visual composition with liquid crystal glass buttons for our humanitarian outreach.',
      'poster.bar.cta': 'Donate / Enquire',
      'poster.bar.compare': 'Compare Original',
      'poster.bar.inspect': 'Inspect Layers',
      'causes.eyebrow': 'URGENT CAUSES 2026',
      'causes.title': 'Real actions. Real impact.',
      'causes.intro': 'Upcoming missions in fundraising: help us reach the goal to deploy each medical, educational, and humanitarian trip across Latin America, Africa, and the Middle East.',
      'causes.tab.all': 'All',
      'causes.tab.latam': 'Latin America',
      'causes.tab.africa': 'Africa',
      'causes.tab.oriente': 'East',
      'causes.c1.pill': 'Upcoming Mission · East',
      'causes.c1.title': 'Pediatric Medical Mission 2026',
      'causes.c1.desc': 'Raising funds to deploy mobile clinics, essential medicines, and child checkups to underserved communities.',
      'causes.c2.pill': 'Upcoming Mission · Africa',
      'causes.c2.title': 'Kenya & Ghana Classrooms Mission',
      'causes.c2.desc': 'Active fundraising for school supplies, classroom furniture, and teacher training ahead of our next deployment.',
      'causes.c3.pill': 'Upcoming Mission · Latin America',
      'causes.c3.title': 'Andean Food Relief Mission 2026',
      'causes.c3.desc': 'Fundraising goal underway to deliver fresh food baskets and community support on our next field trip.',
      'causes.raised': 'Raised',
      'causes.goal': 'Goal',
      'causes.donate': 'Fund this mission',
      'gallery.eyebrow': 'GALLERY',
      'gallery.title': 'My Visual Journal',
      'gallery.intro': 'Explore the world through our lens: missions and journeys in photos and videos',
      'gallery.tab.all': 'All',
      'gallery.tab.peru': 'Peru · Amazon',
      'gallery.tab.chile': 'Chile',
      'gallery.tab.cuba': 'Cuba',
      'gallery.more': 'View More',
      'gallery.bar.label': 'Section 04 · Photo Gallery',
      'gallery.bar.status': '3D tiered carousel with regional filters',
      'footer.tribute': 'aqui va texto',
      'footer.tribute.bold': '',
      'footer.col.1': 'Organization',
      'footer.col.2': 'Missions',
      'footer.col.3': 'Resources',
      'footer.col.4': 'Legal',
      'footer.col.5': 'Contact',
      'footer.hq': 'Adelphos Missionary NGO · Santiago, Chile & Global Outreach.',
      'footer.copy': '© ' + CURRENT_YEAR + ' Adelphos. All rights reserved.',
      'footer.bar.eyebrow': 'Section 05',
      'footer.bar.title': 'Editorial & Footer Layout',
      'footer.bar.desc': 'Institutional footer with teal, crimson, and marigold palette and liquid glass buttons.',
      'modal.title': 'Support Our Mission',
      'modal.subtitle': 'Register your gift or enquiry to support families on the ground.',
      'modal.name.label': 'Full Name',
      'modal.contact.label': 'Phone Number or Email',
      'modal.tier.legend': 'Mission Support Option',
      'modal.notes.label': 'Notes or cause of interest (optional)',
      'modal.cancel': 'Cancel',
      'modal.submit': 'Send Request',
      'modal.success.title': 'Request Received!',
      'modal.success.done': 'Done',
      'chat.trigger': 'Assistant',
      'chat.title': 'Adelphos Assistant',
      'chat.subtitle': 'Mission & search guide',
      'chat.welcome': 'Hi! I am the Adelphos assistant. Ask me about causes, donations, or how to find a mission.',
      'chat.send': 'Send',
      'donate.eyebrow': 'OUR WORK IN VIDEO',
      'donate.title': 'Every gift becomes life and opportunity',
      'donate.intro': 'Your generosity sustains active programs in Latin America, Africa, and the East',
      'donate.impact.badge': 'Your estimated impact',
      'donate.card.eyebrow': 'Donate now',
      'donate.card.title': 'Make a donation',
      'donate.card.desc': 'Your generosity sustains active programs across Latin America, Africa, and the East.',
      'donate.notice': 'Test mode active: you can test the form without any real charge.',
      'donate.chip.other': 'Other',
      'donate.submit': 'Confirm donation',
      'donate.again': 'Make another donation',
    },
  };

  /* -------------------- PURE HELPER FUNCTIONS -------------------- */
  function stepIndex(current, delta, total) {
    if (total <= 0) return 0;
    return (((current + delta) % total) + total) % total;
  }

  function toPercentRect(rect, canvas) {
    return {
      left: ((rect.x / canvas.width) * 100).toFixed(3) + '%',
      top: ((rect.y / canvas.height) * 100).toFixed(3) + '%',
      width: ((rect.width / canvas.width) * 100).toFixed(3) + '%',
      height: ((rect.height / canvas.height) * 100).toFixed(3) + '%',
    };
  }

  function getGalleryItems(region) {
    if (region === 'all') return GLOBAL_GALLERY_ITEMS;
    return REGIONAL_GALLERY_DECKS[region] || GLOBAL_GALLERY_ITEMS;
  }

  function validateEnquiry(input) {
    const errors = {};
    const name = (input.fullName || '').trim();
    const contact = (input.contact || '').trim();
    const notes = (input.notes || '').trim();
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRe = /^\+?[\d\s()-]{8,18}$/;

    if (name.length < 2) {
      errors.fullName = 'Ingresa tu nombre (mínimo 2 caracteres).';
    }
    if (!contact) {
      errors.contact = 'Ingresa un teléfono o correo electrónico.';
    } else if (!emailRe.test(contact) && !phoneRe.test(contact)) {
      errors.contact = 'Ingresa un teléfono válido (ej. +56 2 2345 6789) o correo.';
    }
    if (notes.length > 400) {
      errors.notes = 'Mantén las notas bajo 400 caracteres.';
    }
    return { valid: Object.keys(errors).length === 0, errors };
  }

  global.AdelphosData = {
    PROJECT_PALETTE,
    SLIDER_CANVAS,
    HERO_SLIDES,
    HEADER_NAV_ITEMS,
    HERO_FEATURE_ITEMS,
    SLIDER_DECODED_LAYERS,
    POSTER_CANVAS,
    DECODED_LAYERS,
    PHONE_NUMBERS,
    SOCIAL_HANDLE,
    GALLERY_CANVAS,
    GALLERY_REGIONS,
    CAROUSEL_SLOTS,
    GALLERY_DECODED_LAYERS,
    FOOTER_CANVAS,
    MOTHER_TRAITS,
    FOOTER_SHOWCASE_PHONE,
    FOOTER_DECODED_LAYERS,
    BASKET_TIERS,
    I18N,
    stepIndex,
    toPercentRect,
    getGalleryItems,
    validateEnquiry,
  };
})(window);
