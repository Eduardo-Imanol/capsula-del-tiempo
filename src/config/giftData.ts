export type TimelinePhoto = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type TimelineEntry = {
  id: string;
  date: string;
  title: string;
  body: string;
  highlight?: boolean;
  photo: TimelinePhoto;
};

export type GiftData = {
  recipient: string;
  sender: string;
  eventDate: string;
  youtubeVideoId: string;
  intro: {
    kicker: string;
    title: string;
    subtitle: string;
    cta: string;
    hint: string;
    openLabel: string;
    micTitle: string;
    micBody: string;
    micCta: string;
    micPreparing: string;
    micReady: string;
    micReadyHint: string;
    micDenied: string;
    micUnsupported: string;
  };
  timeline: {
    title: string;
    kicker: string;
    hint: string;
    prologue: string;
    range: string;
    cta: string;
    backLabel: string;
    entries: TimelineEntry[];
  };
  cake: {
    title: string;
    subtitle: string;
    instruction: string;
    micIdle: string;
    micCta: string;
    micLabel: string;
    calibrating: string;
    listening: string;
    denied: string;
    unsupported: string;
    hint: string;
    wish: string;
    candleLabel: string;
    remainingZero: string;
    candleCount: number;
  };
  music: {
    title: string;
    artist: string;
    playLabel: string;
    pauseLabel: string;
    muteLabel: string;
    unmuteLabel: string;
  };
  letter: {
    eyebrow: string;
    title: string;
    paragraphs: string[];
    signoff: string;
    tagline: string;
    replay: string;
    share: string;
    copied: string;
    shareTitle: string;
    shareText: string;
  };
  ui: {
    backToGift: string;
    loading: string;
    phaseLabel: string;
  };
};

const photo = (id: string, alt: string): TimelinePhoto => ({
  src: `https://images.unsplash.com/${id}?auto=format&fit=crop&crop=faces&w=640&h=640&q=80`,
  alt,
  width: 640,
  height: 640,
});

export const giftData: GiftData = {
  recipient: "Valentina",
  sender: "Mamá",
  eventDate: "2026-11-18",
  youtubeVideoId: "qu4Tw7ocewc",

  intro: {
    kicker: "Cápsula del tiempo",
    title: "Tienes un recuerdo especial",
    subtitle: "Para Valentina, con todo mi amor.",
    cta: "Toca para abrir",
    hint: "Un pequeño universo hecho de nosotras",
    openLabel: "Abrir la caja de regalo",
    micTitle: "Habilita el micrófono",
    micBody: "Se utilizará más tarde.",
    micCta: "Habilitar",
    micPreparing: "Esperando…",
    micReady: "Micrófono listo",
    micReadyHint: "Se utilizará más tarde.",
    micDenied: "Sin permiso. Podrás continuar sin micrófono.",
    micUnsupported: "Sin micrófono. Podrás continuar igual.",
  },

  timeline: {
    title: "Tiempo de Recuerdos",
    kicker: "Carta digital interactiva",
    hint: "Desliza para explorar",
    prologue: "Cada fecha guarda un pedacito de nosotras.",
    range: "2007 — 2026",
    cta: "Continuar a tu sorpresa final",
    backLabel: "Volver a la caja de regalo",
    entries: [
      {
        id: "born",
        date: "2007-05-12",
        title: "Naciste",
        body: "La primera vez que te sostuve, el tiempo aprendió a ir más despacio. Desde ese instante, todo tuvo sentido.",
        photo: photo("photo-1544126592-807ade215a0b", "Un recién nacido descansando en brazos de su madre"),
      },
      {
        id: "steps",
        date: "2008-09-03",
        title: "Primeros Pasos",
        body: "Tres pasos inseguros y una risa que llenó la casa entera. Ahí supe que caminarías lejos.",
        photo: photo("photo-1518831959646-742c3a14ebf7", "Una niña pequeña entre flores rojas"),
      },
      {
        id: "school",
        date: "2013-08-26",
        title: "Primer Día de Escuela",
        body: "Con tu mochila más grande que tú y el corazón latiéndote fuerte. Fuiste valiente desde el primer día.",
        photo: photo("photo-1503919545889-aef636e10ad4", "Una niña con mochila camino a la escuela"),
      },
      {
        id: "graduation",
        date: "2025-06-14",
        title: "Graduación",
        body: "Birrete al aire y esa sonrisa tuya que ilumina cualquier lugar. Cuánto orgullo cabe en una madre.",
        photo: photo("photo-1627556704290-2b1f5853ff78", "Graduadas celebrando y lanzando sus birretes"),
      },
      {
        id: "today",
        date: "2026-11-18",
        title: "Hoy",
        body: "Te miro y veo a la mujer extraordinaria en la que te convertiste. Y sigo siendo tu refugio.",
        highlight: true,
        photo: photo("photo-1544005313-94ddf0286df2", "Retrato de una joven sonriendo con luz cálida"),
      },
    ],
  },

  cake: {
    title: "Pide un deseo",
    subtitle: "Cierra los ojos. Este instante es solo tuyo.",
    instruction: "Sopla las velas o tócalas",
    micIdle: "Activa el micrófono para soplar",
    micCta: "Activar micrófono",
    micLabel: "Activar el detector de soplido",
    calibrating: "Ajustando el sonido…",
    listening: "Te escucho… sopla cerca del micrófono",
    denied: "Sin micrófono. Toca cada vela.",
    unsupported: "Toca cada vela para apagarla.",
    hint: "También puedes tocar cada llama",
    wish: "Pide un deseo ✦",
    candleLabel: "Apagar vela",
    remainingZero: "Se apagaron todas las velas",
    candleCount: 5,
  },

  music: {
    title: "Canción Favorita",
    artist: "Nuestra melodía",
    playLabel: "Reproducir música",
    pauseLabel: "Pausar música",
    muteLabel: "Silenciar música",
    unmuteLabel: "Activar sonido",
  },

  letter: {
    eyebrow: "Una cápsula para ti",
    title: "Para mi hija, en tu cumpleaños",
    paragraphs: [
      "Hoy quería regalarte algo que no se puede envolver: un pedacito de nuestra historia. Cada foto, cada fecha y cada palabra de esta cápsula guardan un momento en el que fuiste —sin saberlo— la luz de nuestra casa.",
      "Creciste, y con cada año te volviste más tú: valiente, luminosa, con ese corazón que no cabe en ningún lugar. Verte encontrar tu camino ha sido el regalo más grande de mi vida.",
      "Si algún día el mundo se siente demasiado grande, vuelve aquí. Estas memorias son tuyas, y mi abrazo también. Pide un deseo, mi amor: los tuyos siempre han sido los míos.",
    ],
    signoff: "Con amor, mamá",
    tagline: "para siempre, tu hogar",
    replay: "Volver a ver recuerdos",
    share: "Compartir recuerdo",
    copied: "Enlace copiado",
    shareTitle: "Una cápsula del tiempo para ti",
    shareText: "Abre esta cápsula del tiempo: hay recuerdos, velas y una carta que te esperan.",
  },

  ui: {
    backToGift: "Volver a la caja de regalo",
    loading: "Preparando un recuerdo…",
    phaseLabel: "Cápsula del tiempo",
  },
};

export default giftData;
