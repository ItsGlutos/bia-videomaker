/* ==========================================================================
   Conteúdo editável do site.
   Tudo que é fato, texto ou link fica aqui — o resto é apresentação.
   ========================================================================== */

export const site = {
  name: "Bia Videomaker",
  firstName: "Bia",
  age: 19,
  city: "Cajamar",
  state: "SP",
  year: "2026",

  // TODO: colar o número do WhatsApp no formato internacional, só dígitos.
  // Ex.: "5511999999999". Enquanto estiver vazio, a CTA leva à seção de contato
  // e a página não inventa um número.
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

export const nav = [
  { label: "Sobre", href: "#sobre" },
  { label: "Pós-produção", href: "#pos" },
  { label: "Trabalhos", href: "#trabalhos" },
  { label: "Processo", href: "#processo" },
  { label: "Contato", href: "#contato" },
];

export const bio = [
  "Tenho 19 anos, moro em Cajamar (SP) e filho histórias que acontecem de verdade. Gosto da luz que aparece sem aviso, do riso que escapa no meio da cena e da edição que deixa tudo respirar.",
  "Estou começando — com a esperança de quem acredita que o vídeo pode guardar o que a memória perde. Se você tem uma marca, um evento ou uma ideia, vamos conversar.",
];

export const facts = [
  { label: "Idade", value: "19 anos" },
  { label: "Base", value: "Cajamar, SP" },
  { label: "Formato", value: "16:9 · 1:1 · 9:16" },
  { label: "Foco", value: "Marcas, eventos e ideias" },
];

export type Format = "16:9" | "1:1" | "9:16";

export const formats = ["16:9", "1:1", "9:16"] as const;

export type Work = {
  id: string;
  title: string;
  line: string;
  still: string;
  alt: string;
  demo: boolean;
};

/* Mídia de demonstração: os stills são estudos gráficos, não trabalhos reais.
   Quando o acervo da Bia chegar, troque `still`, `alt` e `demo: false`. */
export const works: Work[] = [
  {
    id: "estudo-01",
    title: "Luz de fim de tarde",
    line: "Estudo de temperatura e silêncio. Um enquadramento que respira antes de cortar.",
    still: "/stills/estudo-01.svg",
    alt: "Estudo gráfico abstrato em amarelo e marsala, com um disco de tinta e textura de papel.",
    demo: true,
  },
  {
    id: "estudo-02",
    title: "Riso solto",
    line: "Estudo de ritmo: dois planos, uma pausa, o riso que entra fora do tempo.",
    still: "/stills/estudo-02.svg",
    alt: "Estudo gráfico abstrato com retângulos translúcidos sobrepostos em amarelo e vinho.",
    demo: true,
  },
  {
    id: "estudo-03",
    title: "Rua em movimento",
    line: "Estudo de deslocamento e cor. O fundo muda de temperatura sem trocar de lugar.",
    still: "/stills/estudo-03.svg",
    alt: "Estudo gráfico abstrato com faixas horizontais e uma mancha de tinta escura.",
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
