/* ==========================================================================
   Conteúdo editável do site.
   Tudo que é fato, texto ou link fica aqui — o resto é apresentação.
   ========================================================================== */

/** Nascimento da Bia em ISO (ano-mês-dia): 9 de novembro de 2006. */
const BIRTH_DATE = "2006-11-09";

/**
 * Idade em anos completos na data informada.
 * Compara mês e dia no fuso local para não depender do parser de datas.
 */
export function ageFrom(birthDate: string, today = new Date()): number {
  const [year, month, day] = birthDate.split("-").map(Number);
  const age = today.getFullYear() - year;
  const beforeBirthday =
    today.getMonth() + 1 < month ||
    (today.getMonth() + 1 === month && today.getDate() < day);
  return beforeBirthday ? age - 1 : age;
}

export const site = {
  name: "Bia Videomaker",
  fullName: "Bianca",
  firstName: "Bia",
  birthDate: BIRTH_DATE,
  age: ageFrom(BIRTH_DATE),
  city: "Cajamar",
  state: "SP",
  year: "2026",

  instagram: {
    handle: "@eubiancarangell",
    url: "https://www.instagram.com/eubiancarangell/",
  },

  // TODO: colar o número do WhatsApp no formato internacional, só dígitos.
  // Ex.: "5511999999999". Enquanto estiver vazio, a CTA principal abre o
  // Instagram (ver contactHref) e a página não inventa um número.
  whatsappPhone: null as string | null,
  whatsappMessage:
    "Oi, Bia! Vi seu portfólio e quero conversar sobre um vídeo.",

  offer: "Um material. Três formatos.",
  offerNote: "Filmes para marcas, eventos e ideias que merecem ser vistas.",
};

export const whatsappIsLive = Boolean(site.whatsappPhone);

/** Prefixa um arquivo de public/ com o base do Vite (ex.: /bia-videomaker/). */
export function asset(path: string) {
  return `${import.meta.env.BASE_URL}${path.replace(/^\//, "")}`;
}

export function whatsappHref() {
  if (!site.whatsappPhone) return "#contato";
  const text = encodeURIComponent(site.whatsappMessage);
  return `https://wa.me/${site.whatsappPhone}?text=${text}`;
}

/**
 * Canal de contato principal. Enquanto o protótipo não tem número de WhatsApp,
 * o Instagram (que já existe) ocupa o lugar da CTA em vez de um cartão vazio.
 */
export function contactHref() {
  if (site.whatsappPhone) return whatsappHref();
  return site.instagram.url;
}

export function contactLabel(short = false) {
  if (site.whatsappPhone) return short ? "WhatsApp" : "Falar no WhatsApp";
  return short ? "Instagram" : "Falar no Instagram";
}

export const nav = [
  { label: "Sobre", href: "#sobre" },
  { label: "Pós-produção", href: "#pos" },
  { label: "Trabalhos", href: "#trabalhos" },
  { label: "Processo", href: "#processo" },
  { label: "Contato", href: "#contato" },
];

export const bio = [
  `Meu nome é Bianca, mas pode me chamar de\u00A0Bia. Tenho ${site.age} anos, moro em Cajamar (SP) e filmo histórias que acontecem de verdade. Gosto da luz que aparece sem aviso, do riso que escapa no meio da cena e da edição que deixa tudo respirar.`,
  "Estou começando — com a esperança de quem acredita que o vídeo pode guardar o que a memória perde. Se você tem uma marca, um evento ou uma ideia, vamos conversar.",
];

export const facts = [
  { label: "Idade", value: `${site.age} anos` },
  { label: "Base", value: "Cajamar, SP" },
  { label: "Formato", value: "16:9 · 1:1 · 9:16" },
  { label: "Foco", value: "Marcas, eventos e ideias" },
];

export type Format = "16:9" | "1:1" | "9:16";

export const formats = ["16:9", "1:1", "9:16"] as const;

export type WorkNote = {
  label: string;
  value: string;
};

export type Work = {
  id: string;
  title: string;
  kind: string;
  line: string;
  notes: WorkNote[];
  still: string;
  alt: string;
  demo: boolean;
};

/* Prova de demonstração: as imagens são estudos gráficos e os resumos são
   textos de exemplo, não relatos de projetos entregues. Quando a Bia enviar o
   acervo real (vídeo + relato), troque `still`, `alt`, `line`, `notes` e
   `demo: false`. */
export const works: Work[] = [
  {
    id: "tiragem-01",
    title: "Batismo",
    kind: "Batismo · igreja",
    line: "Cheguei antes de todo mundo e fiquei com a câmera baixa, perto da água. O filme ficou no que acontece antes do mergulho: a mão que procura a outra, a respiração funda, a família em silêncio. Cortei pouco — o som do lugar faz metade do trabalho.",
    notes: [
      { label: "Captação", value: "Ritual, família e som do lugar" },
      { label: "Edição", value: "Cortes longos, pouca intervenção" },
      { label: "Saídas", value: "16:9 · 1:1 · 9:16" },
    ],
    still: "/stills/demo-batismo.svg",
    alt: "Estudo gráfico em papel creme: um feixe dourado desce sobre uma figura diante de ondas marsala.",
    demo: true,
  },
  {
    id: "tiragem-02",
    title: "Casamento",
    kind: "Casamento · dia inteiro",
    line: "Um dia inteiro de gravação para um filme de três minutos. A parte difícil não foi filmar: foi escolher. Deixei de fora o excesso e fiquei com o primeiro olhar, o abraço da mãe e a pista cheia — o resto virou material para os cortes curtos.",
    notes: [
      { label: "Captação", value: "Preparação, cerimônia e festa" },
      { label: "Edição", value: "Seleção e ritmo" },
      { label: "Saídas", value: "16:9 · 1:1 · 9:16" },
    ],
    still: "/stills/demo-casamento.svg",
    alt: "Estudo gráfico com dois anéis sobrepostos, um dourado e um marsala, sobre papel creme.",
    demo: true,
  },
  {
    id: "tiragem-03",
    title: "Mega Help",
    kind: "Evento · Igreja Universal",
    line: "Palco grande, luz mudando o tempo todo e pouca margem para repetir. Gravei o que acontecia no palco sem perder a plateia e trabalhei o áudio da mesa junto com a imagem. O resumo saiu no mesmo fim de semana, ainda com o barulho do evento na cabeça.",
    notes: [
      { label: "Captação", value: "Palco, plateia e áudio da mesa" },
      { label: "Edição", value: "Resumo no fim de semana" },
      { label: "Saídas", value: "16:9 · 1:1 · 9:16" },
    ],
    still: "/stills/demo-mega-help.svg",
    alt: "Estudo gráfico escuro com feixes de luz dourados sobre um palco marsala e uma plateia de pontos.",
    demo: true,
  },
];

export const process = [
  {
    step: "01",
    title: "Briefing",
    text: "Entendo o que você precisa mostrar, para quem e onde o vídeo vai viver. Sem roteiro engessado: a conversa define o tom.",
  },
  {
    step: "02",
    title: "Diária",
    text: "Um dia de captação. Luz, som ambiente e os detalhes que só aparecem quando a câmera fica ligada um pouco mais.",
  },
  {
    step: "03",
    title: "Tiragem",
    text: "A mesma gravação vira três saídas: o filme em 16:9, o corte quadrado e o vertical. Uma diária, três formatos.",
  },
  {
    step: "04",
    title: "Entrega",
    text: "Arquivos organizados, prontos para publicar. Ajustes combinados antes, para o vídeo sair do jeito que você imaginou.",
  },
];

export const passes = [
  { format: "16:9", label: "Filme", note: "YouTube, site, apresentação" },
  { format: "1:1", label: "Corte", note: "Feed, carrossel, anúncio" },
  { format: "9:16", label: "Vertical", note: "Reels, stories, TikTok" },
] as const;
