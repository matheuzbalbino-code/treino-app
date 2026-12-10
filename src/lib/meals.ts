export interface OpcaoRefeicao {
  nome: string;
  kcal: number;
  proteina: number;
  carbo: number;
  budget: boolean;
  porcoes: string[];
  dica: string;
}

export interface CategoriaRefeicao {
  id: string;
  label: string;
  horario: string;
  cor: string;
  agua: string;
  desc: string;
  opcoes: OpcaoRefeicao[];
}

export type NivelSobremesa = "liberado" | "moderado" | "controle";

export interface Sobremesa {
  id: string;
  label: string;
  kcal: number;
  proteina: number;
  carbo: number;
  nivel: NivelSobremesa;
  nivelLabel: string;
  porcoes: string[];
  dica: string;
  quando: string;
  comoDosar: string;
}

export interface CheatMeal {
  id: string;
  label: string;
  kcal: number;
  proteina: number;
  carbo: number;
  porcoes: string[];
  dica: string;
  quando: string;
  comoDosar: string;
}

export interface RegraCheat {
  titulo: string;
  desc: string;
}

export interface HorarioAgua {
  momento: string;
  ml: number;
}

export interface PassoDeficit {
  titulo: string;
  desc: string;
}

export interface TrocaCalorias {
  refeicao: string;
  antes: string;
  troca: string;
  economia: string;
}

export interface CategoriaAlimentos {
  cat: string;
  cor: string;
  items: string[];
}

export interface GrupoExercicios {
  tipo: string;
  cor: string;
  exercicios: { nome: string; detalhe: string }[];
}

export interface DiaCardio {
  dia: string;
  label: string;
  cardio: string;
  dica: string;
}

export const CATEGORIAS_REFEICOES: CategoriaRefeicao[] = [
  {
    id: "pre",
    label: "Pré-treino",
    horario: "30–60min antes",
    cor: "#FF9800",
    agua: "300ml antes de começar",
    desc: "Energia rápida + sustentada. Nada pesado.",
    opcoes: [
      {
        nome: "Banana com Pasta de Amendoim",
        kcal: 210,
        proteina: 5,
        carbo: 30,
        budget: false,
        porcoes: ["1 banana média", "1 colher de sopa rasa de pasta de amendoim"],
        dica: "Clássico. Banana dá energia rápida, amendoim sustenta.",
      },
      {
        nome: "Batata-doce com Ovo Cozido",
        kcal: 230,
        proteina: 9,
        carbo: 35,
        budget: false,
        porcoes: [
          "1 batata-doce pequena (~150g / 3 colheres de sopa cheia cozida)",
          "1 ovo cozido",
        ],
        dica: "Carboidrato complexo + proteína leve.",
      },
      {
        nome: "Pão Integral com Queijo Branco",
        kcal: 200,
        proteina: 10,
        carbo: 28,
        budget: false,
        porcoes: [
          "2 fatias de pão integral",
          "2 fatias finas de queijo branco (ou 2 colheres sopa de cottage)",
        ],
        dica: "Prático. Prepare na noite anterior se treinar cedo.",
      },
      {
        nome: "Iogurte Grego com Granola",
        kcal: 220,
        proteina: 12,
        carbo: 26,
        budget: false,
        porcoes: [
          "1 pote de iogurte grego natural (170g)",
          "2 colheres de sopa de granola sem açúcar",
        ],
        dica: "Leve. Ideal pra quem não tolera comer muito antes.",
      },
      {
        nome: "Só uma Banana",
        kcal: 89,
        proteina: 1,
        carbo: 23,
        budget: true,
        porcoes: ["1 banana média"],
        dica: "Simples e eficiente. Se não tiver nada, a banana resolve.",
      },
      {
        nome: "Cuscuz com Ovo Cozido",
        kcal: 200,
        proteina: 8,
        carbo: 32,
        budget: true,
        porcoes: [
          "4 colheres de sopa de cuscuz hidratado com água e sal",
          "1 ovo cozido",
        ],
        dica: "Baratíssimo, energético e fácil de preparar.",
      },
      {
        nome: "Bolacha Cream Cracker com Requeijão",
        kcal: 175,
        proteina: 4,
        carbo: 24,
        budget: true,
        porcoes: ["4 bolachas cream cracker", "1 colher de sopa de requeijão light"],
        dica: "Opção rápida quando não tem mais nada em casa.",
      },
    ],
  },
  {
    id: "cafe",
    label: "Café da Manhã",
    horario: "Pós-treino / manhã",
    cor: "#FFD700",
    agua: "500ml ao acordar + 300ml com a refeição",
    desc: "Maior refeição do dia. Alta proteína para recuperação.",
    opcoes: [
      {
        nome: "Omelete com Legumes + Pão Integral",
        kcal: 400,
        proteina: 28,
        carbo: 30,
        budget: false,
        porcoes: [
          "3 ovos inteiros",
          "1/2 tomate picado (2 colheres de sopa)",
          "1/4 cebola (1 colher de sopa)",
          "2 fatias de pão integral",
        ],
        dica: "Rico em proteína e colina. Variado e rápido.",
      },
      {
        nome: "Tapioca com Frango e Queijo",
        kcal: 380,
        proteina: 32,
        carbo: 35,
        budget: false,
        porcoes: [
          "3 colheres de sopa de goma de tapioca",
          "4 colheres de sopa de frango desfiado (~80g)",
          "1 fatia de queijo branco",
        ],
        dica: "Sem glúten, alta proteína. Preparo em 5 minutos.",
      },
      {
        nome: "Vitamina de Banana, Aveia e Whey",
        kcal: 450,
        proteina: 35,
        carbo: 45,
        budget: false,
        porcoes: [
          "1 banana congelada",
          "2 colheres de sopa cheias de aveia",
          "1 scoop de whey (30g)",
          "200ml de leite desnatado ou vegetal",
        ],
        dica: "Ideal se não tiver fome pós-treino.",
      },
      {
        nome: "Panqueca de Aveia com Mel",
        kcal: 360,
        proteina: 18,
        carbo: 42,
        budget: false,
        porcoes: [
          "4 colheres de sopa de aveia em flocos",
          "2 ovos inteiros",
          "1 banana amassada",
          "1 colher de chá de mel para finalizar",
        ],
        dica: "Sem farinha de trigo. Naturalmente adoçado.",
      },
      {
        nome: "Ovos Mexidos com Pão Francês",
        kcal: 280,
        proteina: 16,
        carbo: 28,
        budget: true,
        porcoes: [
          "3 ovos mexidos com 1 colher de chá de azeite",
          "1 pão francês",
          "Sal e pimenta a gosto",
        ],
        dica: "O café mais barato e eficiente. Proteína garantida.",
      },
      {
        nome: "Mingau de Aveia com Banana",
        kcal: 300,
        proteina: 9,
        carbo: 52,
        budget: true,
        porcoes: [
          "4 colheres de sopa de aveia em flocos",
          "200ml de água ou leite",
          "1 banana amassada",
          "Canela a gosto",
        ],
        dica: "Carbo de qualidade, saciante e barato.",
      },
      {
        nome: "Cuscuz com 2 Ovos Cozidos",
        kcal: 260,
        proteina: 14,
        carbo: 34,
        budget: true,
        porcoes: [
          "5 colheres de sopa de cuscuz hidratado",
          "2 ovos cozidos ou mexidos",
          "Café preto sem açúcar",
        ],
        dica: "Nordestino e eficiente. Custo: ~R$1–2 por refeição.",
      },
    ],
  },
  {
    id: "almoco",
    label: "Almoço",
    horario: "12h–13h",
    cor: "#4CAF50",
    agua: "300ml antes, 300ml após",
    desc: "Refeição completa e equilibrada. Não pule!",
    opcoes: [
      {
        nome: "Frango + Arroz Integral + Feijão + Salada",
        kcal: 520,
        proteina: 42,
        carbo: 55,
        budget: false,
        porcoes: [
          "1 filé de frango grelhado (~150g / palma da mão)",
          "4 colheres de sopa de arroz integral",
          "2 colheres de sopa de feijão cozido",
          "Salada à vontade (alface, tomate, pepino)",
        ],
        dica: "O prato perfeito. Arroz + feijão = proteína completa.",
      },
      {
        nome: "Carne Moída + Batata-doce + Legumes",
        kcal: 490,
        proteina: 38,
        carbo: 48,
        budget: false,
        porcoes: [
          "120g de carne moída patinho (~5 colheres de sopa)",
          "1 batata-doce média cozida (~200g)",
          "Abobrinha ou chuchu à vontade",
        ],
        dica: "Troque a batata por mais legumes para low-carb.",
      },
      {
        nome: "Macarrão Integral com Atum e Azeite",
        kcal: 480,
        proteina: 34,
        carbo: 58,
        budget: false,
        porcoes: [
          "5 colheres de sopa de macarrão integral cozido",
          "1 lata de atum em água escorrido (120g)",
          "1 colher de sopa de azeite",
          "Tomate cereja e rúcula a gosto",
        ],
        dica: "Rápido. Ômega-3 do atum ajuda na recuperação.",
      },
      {
        nome: "Peixe Assado + Arroz + Salada",
        kcal: 440,
        proteina: 40,
        carbo: 40,
        budget: false,
        porcoes: [
          "1 filé de tilápia ou merluza (~160g)",
          "4 colheres de sopa de arroz",
          "Salada verde com limão e azeite",
        ],
        dica: "Mais leve e rico em proteína magra.",
      },
      {
        nome: "Arroz + Feijão + Frango na AirFryer",
        kcal: 490,
        proteina: 38,
        carbo: 52,
        budget: true,
        porcoes: [
          "4 colheres de sopa de arroz branco",
          "2 colheres de sopa de feijão cozido",
          "1 sobrecoxa ou filé (~150g) na airfryer com alho e sal",
          "Salada de alface e tomate",
        ],
        dica: "Comida caseira real. Econômico, saboroso e eficiente.",
      },
      {
        nome: "3 Ovos Cozidos + Arroz + Salada Simples",
        kcal: 380,
        proteina: 22,
        carbo: 42,
        budget: true,
        porcoes: [
          "3 ovos cozidos",
          "4 colheres de sopa de arroz",
          "Alface e tomate à vontade",
          "Sal, azeite e limão",
        ],
        dica: "Proteína barata e completa. Funcional.",
      },
      {
        nome: "Macarrão com Sardinha",
        kcal: 420,
        proteina: 28,
        carbo: 50,
        budget: true,
        porcoes: [
          "5 colheres de sopa de macarrão cozido",
          "1 lata de sardinha em molho de tomate",
          "1 colher de chá de azeite",
          "Pimenta a gosto",
        ],
        dica: "Sardinha = proteína + ômega-3 pelo preço mais baixo.",
      },
      {
        nome: "Caldo Grosso de Feijão com Ovo",
        kcal: 300,
        proteina: 18,
        carbo: 35,
        budget: true,
        porcoes: [
          "1 tigela de caldo de feijão grosso (~300ml)",
          "2 ovos cozidos fatiados por cima",
          "Cebolinha e farinha de mandioca a gosto",
        ],
        dica: "Nutritivo, quente e muito barato. Rico em ferro.",
      },
    ],
  },
  {
    id: "tarde",
    label: "Café da Tarde",
    horario: "15h–16h",
    cor: "#9C27B0",
    agua: "300ml",
    desc: "Lanche moderado. Não chegue com fome no jantar.",
    opcoes: [
      {
        nome: "Frutas com Castanhas",
        kcal: 220,
        proteina: 4,
        carbo: 28,
        budget: false,
        porcoes: ["1 maçã ou pera média", "10 castanhas-do-pará (ou ~20g de amêndoas)"],
        dica: "Gorduras boas das castanhas prolongam saciedade.",
      },
      {
        nome: "Iogurte Grego com Mel e Chia",
        kcal: 200,
        proteina: 14,
        carbo: 20,
        budget: false,
        porcoes: [
          "1 pote de iogurte grego natural (170g)",
          "1 colher de chá de mel",
          "1 colher de sopa de chia",
        ],
        dica: "Chia inchadinha = muita saciedade com poucas calorias.",
      },
      {
        nome: "Wrap Integral com Frango",
        kcal: 300,
        proteina: 22,
        carbo: 28,
        budget: false,
        porcoes: [
          "1 tortilha integral pequena",
          "3 colheres de sopa de frango desfiado",
          "1 fatia de queijo branco",
          "Alface à vontade",
        ],
        dica: "Opção robusta para dias de maior gasto.",
      },
      {
        nome: "Vitamina de Abacate Light",
        kcal: 180,
        proteina: 5,
        carbo: 14,
        budget: false,
        porcoes: [
          "3 colheres de sopa de abacate maduro",
          "200ml de leite desnatado",
          "1 colher de chá de cacau em pó",
          "Gelo",
        ],
        dica: "Gorduras do abacate são ótimas para hormônios.",
      },
      {
        nome: "Só uma Fruta",
        kcal: 90,
        proteina: 1,
        carbo: 22,
        budget: true,
        porcoes: ["1 banana, maçã, laranja ou manga — o que tiver em casa"],
        dica: "Simples e natural. Resolve quando o orçamento está curto.",
      },
      {
        nome: "Café + 3 Bolachas",
        kcal: 80,
        proteina: 1,
        carbo: 14,
        budget: true,
        porcoes: ["1 xícara de café preto (prefira sem açúcar)", "3 bolachas cream cracker"],
        dica: "Mínimo calórico. Se o objetivo é déficit, essa ajuda.",
      },
      {
        nome: "Iogurte Natural Simples",
        kcal: 100,
        proteina: 8,
        carbo: 12,
        budget: true,
        porcoes: ["1 pote de iogurte natural desnatado (200g)", "Opcional: canela ou mel"],
        dica: "Barato, proteico e fácil. Substituto do iogurte grego.",
      },
    ],
  },
  {
    id: "jantar",
    label: "Jantar",
    horario: "19h–20h (se tiver fome)",
    cor: "#607D8B",
    agua: "300ml antes de dormir",
    desc: "Quando jantar, mantenha extremamente leve. Foco em saciedade com mínimo calórico.",
    opcoes: [
      {
        nome: "Sopa de Legumes Caseira",
        kcal: 130,
        proteina: 5,
        carbo: 20,
        budget: false,
        porcoes: [
          "1 tigela média de sopa (~300ml)",
          "Cenoura, abobrinha, chuchu e cebola",
          "1 colher de sopa de azeite para finalizar",
        ],
        dica: "Volume alto, calorias baixas. Perfeito para noite.",
      },
      {
        nome: "Omelete de Clara com Queijo",
        kcal: 150,
        proteina: 18,
        carbo: 2,
        budget: false,
        porcoes: ["3 claras de ovo (ou 2 ovos inteiros)", "1 fatia fina de queijo branco"],
        dica: "Proteína alta, quase zero carb.",
      },
      {
        nome: "Iogurte Natural com Canela",
        kcal: 100,
        proteina: 8,
        carbo: 12,
        budget: false,
        porcoes: ["1 pote de iogurte natural desnatado (200g)", "1 colher de chá de canela"],
        dica: "Canela controla glicemia. Levíssimo.",
      },
      {
        nome: "Salada Verde com Atum",
        kcal: 160,
        proteina: 20,
        carbo: 4,
        budget: false,
        porcoes: [
          "Alface, rúcula e tomate à vontade",
          "1/2 lata de atum em água (~60g)",
          "1 colher de chá de azeite + limão",
        ],
        dica: "Praticamente não conta na dieta.",
      },
      {
        nome: "Chá + Castanhas",
        kcal: 90,
        proteina: 2,
        carbo: 3,
        budget: false,
        porcoes: [
          "1 xícara de chá (camomila, erva-doce — sem açúcar)",
          "5–6 castanhas ou amêndoas",
        ],
        dica: "Fome leve? Essa combinação resolve.",
      },
      {
        nome: "2 Ovos Cozidos",
        kcal: 140,
        proteina: 12,
        carbo: 1,
        budget: true,
        porcoes: ["2 ovos cozidos", "Sal e pimenta a gosto"],
        dica: "O jantar mais simples e proteico. Não tem mais barato.",
      },
      {
        nome: "Chá sem Açúcar",
        kcal: 0,
        proteina: 0,
        carbo: 0,
        budget: true,
        porcoes: ["1–2 xícaras de chá quente à sua escolha", "Sem açúcar"],
        dica: "Se não tiver fome real (só vontade de beliscar), o chá resolve.",
      },
      {
        nome: "Banana com Canela",
        kcal: 100,
        proteina: 1,
        carbo: 26,
        budget: true,
        porcoes: ["1 banana madura", "1 colher de chá de canela em pó"],
        dica: "Doce natural, saciante e baratíssimo.",
      },
    ],
  },
];

export const SOBREMESAS: Sobremesa[] = [
  {
    id: "sob-gelatina",
    label: "Gelatina diet",
    kcal: 10,
    proteina: 1,
    carbo: 1,
    nivel: "liberado",
    nivelLabel: "Quase zero",
    porcoes: ["1 pote de gelatina diet (100g)", "Opcional: 1 colher de iogurte natural por cima"],
    dica: "Praticamente sem calorias. Pode comer todo dia sem impacto no déficit. Saciante e refrescante.",
    quando: "Todo dia se quiser. Ideal após o jantar para matar a vontade de doce.",
    comoDosar: "Sem restrição. Use como aliada diária para reduzir vontade de doces mais pesados.",
  },
  {
    id: "sob-frutas",
    label: "Frutas com Canela",
    kcal: 80,
    proteina: 1,
    carbo: 20,
    nivel: "liberado",
    nivelLabel: "Liberado",
    porcoes: [
      "1 xícara de morangos ou melancia fatiada",
      "1 colher de chá de canela",
      "Opcional: hortelã",
    ],
    dica: "Frutas vermelhas têm baixíssimo índice glicêmico. Morangos, framboesas e melancia são os melhores para dieta.",
    quando: "Todo dia. Melhor no café da tarde ou após o treino.",
    comoDosar: "Sem restrição de frequência. Só evite banana + manga à noite (açúcar alto).",
  },
  {
    id: "sob-iogurte-especial",
    label: "Iogurte com Cacau e Mel",
    kcal: 160,
    proteina: 12,
    carbo: 18,
    nivel: "liberado",
    nivelLabel: "Recomendado",
    porcoes: [
      "1 pote de iogurte grego natural (170g)",
      "1 colher de chá de cacau em pó 100%",
      "1 colher de chá de mel",
    ],
    dica: "Satisfaz a vontade de chocolate com proteína e probióticos. O cacau em pó puro tem flavonóides que melhoram humor.",
    quando: "Todo dia como sobremesa ou lanche da tarde.",
    comoDosar: "Sem restrição. Substitua por qualquer outra sobremesa pesada da semana.",
  },
  {
    id: "sob-arrozdoce",
    label: "Arroz Doce Caseiro",
    kcal: 220,
    proteina: 5,
    carbo: 40,
    nivel: "moderado",
    nivelLabel: "Moderado",
    porcoes: [
      "1 porção pequena (~150g / 3 colheres de sopa cheias)",
      "Canela por cima",
      "Sem leite condensado — use adoçante ou mel",
    ],
    dica: "Rico em carboidrato de digestão rápida. Não coma à noite se o objetivo é déficit. Melhor como sobremesa do almoço.",
    quando: "2–3x/semana, sempre no almoço ou tarde. Nunca à noite.",
    comoDosar: "Compensa cortando o arroz comum naquele almoço. Não combine com outro carboidrato na mesma refeição.",
  },
  {
    id: "sob-sorvete-light",
    label: "Sorvete de Fruta (picolé)",
    kcal: 60,
    proteina: 0,
    carbo: 14,
    nivel: "moderado",
    nivelLabel: "Moderado",
    porcoes: [
      "1 picolé de fruta sem cobertura (manga, morango, limão)",
      "Evite picolés cremosos com cobertura de chocolate",
    ],
    dica: "Picolé de fruta simples é a versão mais leve. Cremoso pode passar de 250 kcal. Sempre leia o rótulo — os 'light' às vezes têm mais açúcar.",
    quando: "3–4x/semana como sobremesa. À tarde ou logo após o almoço.",
    comoDosar: "Um picolé de fruta não quebra o déficit. Dois picolés cremosos com cobertura, quebram. Mantenha o 'budget' em mente.",
  },
  {
    id: "sob-bolo-cenoura",
    label: "Bolo de Cenoura Caseiro (fatia)",
    kcal: 280,
    proteina: 4,
    carbo: 42,
    nivel: "moderado",
    nivelLabel: "Moderado",
    porcoes: [
      "1 fatia média (aprox. 80g)",
      "Sem cobertura de brigadeiro — com cacau em pó é mais leve",
    ],
    dica: "Caseiro é sempre melhor. Troque açúcar por adoçante culinário e reduza 30% das calorias. Com cobertura de chocolate passa de 400 kcal.",
    quando: "1–2x/semana, no café da manhã ou café da tarde. Não à noite.",
    comoDosar: "Encaixe nos dias de treino pesado. Corte o lanche da tarde 'normal' e substitua pela fatia de bolo.",
  },
  {
    id: "sob-bolo-choc",
    label: "Bolo de Chocolate Caseiro (fatia)",
    kcal: 350,
    proteina: 5,
    carbo: 50,
    nivel: "controle",
    nivelLabel: "Controle",
    porcoes: ["1 fatia pequena (aprox. 70g)", "Sem cobertura densa"],
    dica: "Alta caloria, baixo nutriente. Se for comer, seja 1 fatia pequena — não repita. Com versão 'fit' (aveia, banana, cacau) cai para ~200 kcal.",
    quando: "Máx. 1–2x/semana como sobremesa do almoço. Nunca como jantar.",
    comoDosar: "Trate como 'crédito especial' da semana. Se comer bolo na quinta, a sobremesa de sexta é gelatina. Compensa sempre.",
  },
  {
    id: "sob-sorvete-pote",
    label: "Sorvete de Pote (bola)",
    kcal: 200,
    proteina: 3,
    carbo: 28,
    nivel: "controle",
    nivelLabel: "Controle",
    porcoes: ["1 bola média (100g)", "Sem calda, cobertura ou wafer"],
    dica: "1 bola = ok. 3 bolas com calda de chocolate e chantilly = ~600 kcal. O perigo é a falta de controle de porção. Coloque em uma tigela pequeníssima.",
    quando: "Máx. 2x/semana. Nunca quando você já 'escorregou' naquele dia.",
    comoDosar: "Escolha 2 dias fixos da semana para o sorvete de pote — isso evita o 'foi só hoje' que vira todo dia.",
  },
  {
    id: "sob-brigadeiro",
    label: "Brigadeiro",
    kcal: 100,
    proteina: 1,
    carbo: 14,
    nivel: "controle",
    nivelLabel: "Controle",
    porcoes: ["1 brigadeiro médio (25g)", "Não combine com bolo no mesmo dia"],
    dica: "100 kcal parece pouco, mas ninguém come 1 brigadeiro. Se for festa ou ocasião especial, limite estritamente a 2 unidades e beba água entre eles.",
    quando: "Ocasiões especiais. Máx. 1–2x/semana total (não todo dia).",
    comoDosar: "Seja honesto consigo mesmo. 2 brigadeiros = 200 kcal extras. Compensa com 30 min de caminhada ou cortando o carboidrato de uma refeição.",
  },
];

export const CHEAT_MEALS: CheatMeal[] = [
  {
    id: "cheat-sanduiche",
    label: "Pão com Presunto e Queijo",
    kcal: 320,
    proteina: 18,
    carbo: 34,
    porcoes: [
      "2 fatias de pão de forma (ou 1 pão francês)",
      "2 fatias de presunto (40g)",
      "2 fatias de queijo muçarela ou prato (40g)",
      "Opcional: fio de azeite ou mostarda",
    ],
    dica: "Evite adicionar maionese (+100 kcal). Com mostarda ou azeite o sabor se mantém. Use pão integral para reduzir o índice glicêmico.",
    quando: "Lanche da tarde ou pré-treino leve (não à noite). Máx. 2x/semana.",
    comoDosar: "Encaixe no lanche da tarde nos dias de treino, quando você vai queimar as calorias extras. Compensa cortando o jantar ou trocando por uma sopa leve nesse dia.",
  },
  {
    id: "cheat-paodequeijo",
    label: "Pão de Queijo (à noite)",
    kcal: 280,
    proteina: 7,
    carbo: 36,
    porcoes: ["3 pães de queijo médios (aprox. 90g no total)", "Café preto sem açúcar ao lado"],
    dica: "Pão de queijo é rico em amido e gordura saturada. À noite, o carboidrato se armazena com mais facilidade. Se comer, seja nos menores e limite a 3 unidades.",
    quando: "Máx. 1x/semana, de preferência após um dia de treino intenso.",
    comoDosar: "Se comer pão de queijo à noite, zere os outros carboidratos da noite (nada de arroz, macarrão ou fruta). E no dia seguinte, faça um cardio leve de 20 min para compensar.",
  },
  {
    id: "cheat-pizza",
    label: "Pizza (fatias)",
    kcal: 580,
    proteina: 22,
    carbo: 68,
    porcoes: ["2 fatias de pizza comum (mussarela ou frango)", "Água com gás no lugar de refrigerante"],
    dica: "2 fatias = ~580 kcal. Isso representa quase metade da meta diária. Prefira sabores menos gordurosos (frango, atum, mussarela). Evite bordas recheadas e catupiry.",
    quando: "Máx. 1x/semana no máximo, como refeição principal (não adicionar nada mais calórico no dia).",
    comoDosar: "Programe a pizza para um sábado ou domingo — dias que você já planeja um déficit menor. Nos outros dias da semana, mantenha tudo no trilho para 'guardar' essas calorias.",
  },
  {
    id: "cheat-hamburguer",
    label: "Hambúrguer Caseiro",
    kcal: 490,
    proteina: 30,
    carbo: 40,
    porcoes: [
      "1 pão brioche pequeno",
      "1 hambúrguer de 120g (frango ou patinho)",
      "1 fatia de queijo",
      "Alface, tomate, mostarda",
    ],
    dica: "Versão caseira é sempre melhor. Evite maionese industrial (+120 kcal), batata frita (+350 kcal) e refrigerante (+150 kcal). Com esses cuidados, cabe no déficit.",
    quando: "1x/semana como refeição do almoço (não jantar).",
    comoDosar: "Trate como refeição do almoço, não lanche. Corte o café da tarde nesse dia para compensar. Prefira fazer em casa para controlar os ingredientes.",
  },
  {
    id: "cheat-salgado",
    label: "Salgado Frito (coxinha, esfiha)",
    kcal: 300,
    proteina: 10,
    carbo: 32,
    porcoes: ["1 coxinha grande ou 2 esfihas médias", "Água ou café sem açúcar"],
    dica: "Frituras têm gordura trans e saturada elevada. Absorção lenta, difícil de encaixar no déficit. Se for comer, prefira assado — o mesmo sabor com metade da caloria.",
    quando: "Máx. 1–2x/semana como lanche, nunca como refeição principal.",
    comoDosar: "Substitua o lanche da tarde por um salgado quando necessário — mas não no mesmo dia que você já 'escorregou' em outra coisa. Um desvio por dia, máximo.",
  },
];

export const REGRAS_CHEAT: RegraCheat[] = [
  {
    titulo: "Regra dos 2 desvios por semana",
    desc: "Você pode ter 2 refeições fora da dieta (cheat) ou sobremesas 'pesadas' por semana. Não 2 por dia — 2 por semana. Distribua: uma no meio da semana, outra no fim de semana.",
  },
  {
    titulo: "Compense sempre no mesmo dia",
    desc: "Comeu algo pesado? Corte um carboidrato na próxima refeição. Pizza no almoço = jantar levíssimo (sopa ou omelete). Não 'deve para amanhã' — amanhã vira outro desvio.",
  },
  {
    titulo: "Desvie nos dias de treino pesado",
    desc: "Pernas e superiores são os treinos de maior gasto. Nesses dias você já consumiu glicogênio. Um carboidrato extra vai para a recuperação, não para a gordura. Use isso a seu favor.",
  },
  {
    titulo: "Nunca desvie dois dias seguidos",
    desc: "Um dia fora da dieta = normal. Dois dias seguidos = hábito se formando. Quebre o ciclo. Se escorregou hoje, amanhã é 100% no trilho, sem negociação.",
  },
  {
    titulo: "Planeje o desvio com antecedência",
    desc: "‘Vou comer pizza no sábado’ é melhor do que ‘comia coxinha às 23h por impulso’. Desvios planejados têm porção controlada. Desvios por impulso não têm limite.",
  },
  {
    titulo: "Use a Calc para medir o impacto",
    desc: "Antes de comer algo duvidoso, jogue na Calculadora (aba CALC). Ver que 3 coxinhas = 40% da sua meta diária muda a decisão.",
  },
];

export const HORARIOS_AGUA: HorarioAgua[] = [
  { momento: "Ao acordar", ml: 500 },
  { momento: "Pré-treino", ml: 300 },
  { momento: "Durante o treino", ml: 500 },
  { momento: "Pós-treino", ml: 300 },
  { momento: "Almoço", ml: 300 },
  { momento: "Tarde", ml: 400 },
  { momento: "Noite / Jantar", ml: 300 },
];

export const PASSOS_DEFICIT: PassoDeficit[] = [
  {
    titulo: "Calcule seu TDEE",
    desc: "Seu gasto diário estimado aparece no topo desta aba e na Calc. Ele é calculado pelo seu peso e nível de atividade — ajuste seus dados em “Seus dados” e ele recalcula.",
  },
  {
    titulo: "Defina o déficit",
    desc: "Corte 300–500 kcal/dia do TDEE. Déficit ideal: 300–500 kcal/dia. Abaixo de 300 o resultado é lento; acima de 500 fica difícil manter.",
  },
  {
    titulo: "Bata a proteína",
    desc: "Coma 2 g de proteína por kg de peso por dia. A proteína preserva o músculo enquanto você perde gordura.",
  },
  {
    titulo: "Pese-se 1x por semana",
    desc: "Sempre no mesmo dia e horário, de manhã e em jejum. O peso oscila dia a dia — compare semanas, não dias.",
  },
  {
    titulo: "Ajuste a cada 2 semanas",
    desc: "Perdeu menos de 0,5 kg em 2 semanas? Aumente o déficit em 100 kcal ou some 20 min de caminhada por dia. Perdeu mais de 1 kg por semana? Reduza o déficit — você pode estar perdendo músculo.",
  },
];

export const TROCAS_CALORIAS: TrocaCalorias[] = [
  {
    refeicao: "Café da manhã",
    antes: "Pão francês com manteiga + café com açúcar (~350 kcal)",
    troca: "Pão integral com ovo + café sem açúcar",
    economia: "−120 kcal",
  },
  {
    refeicao: "Almoço",
    antes: "Refrigerante (lata 350ml) no almoço",
    troca: "Água com gás + limão",
    economia: "−150 kcal",
  },
  {
    refeicao: "Lanche da tarde",
    antes: "Salgado frito (coxinha)",
    troca: "Iogurte natural + fruta",
    economia: "−200 kcal",
  },
  {
    refeicao: "Jantar",
    antes: "Arroz + macarrão juntos no jantar",
    troca: "Arroz + salada à vontade",
    economia: "−150 kcal",
  },
  {
    refeicao: "Sobremesa",
    antes: "Bolo de chocolate com cobertura (fatia grande)",
    troca: "Gelatina diet + frutas com canela",
    economia: "−250 kcal",
  },
];

export const ALIMENTOS_DEFICIT: CategoriaAlimentos[] = [
  {
    cat: "O QUE CORTAR",
    cor: "#e63946",
    items: [
      "Refrigerante e suco de caixinha",
      "Frituras (coxinha, pastel, batata frita)",
      "Açúcar no café e no suco",
      "Embutidos (salsicha, mortadela, bacon)",
      "Molhos prontos (maionese, ketchup em excesso)",
      "Pão branco e massas refinadas em excesso",
    ],
  },
  {
    cat: "O QUE PRIORIZAR",
    cor: "#4CAF50",
    items: [
      "Ovos — proteína barata e completa",
      "Frango, peixe e carne magra",
      "Arroz + feijão — proteína completa e barata",
      "Legumes e salada à vontade",
      "Frutas (morango, melancia, maçã)",
      "Água — 35 ml por kg de peso por dia",
    ],
  },
];

export const EXERCICIOS_DEFICIT: GrupoExercicios[] = [
  {
    tipo: "CARDIO — QUEIMA EXTRA",
    cor: "#2196F3",
    exercicios: [
      { nome: "Caminhada rápida 30 min", detalhe: "~150 kcal — pode fazer todo dia" },
      { nome: "Bicicleta 20 min", detalhe: "~180 kcal — leve para o joelho" },
      { nome: "Elíptico 20 min pós-treino", detalhe: "~200 kcal — aproveita o treino" },
    ],
  },
  {
    tipo: "MUSCULAÇÃO — PRESERVA O MÚSCULO",
    cor: "#e63946",
    exercicios: [
      {
        nome: "Treino de força 4x/semana",
        detalhe: "A dieta faz 80% do trabalho. O treino preserva o músculo enquanto você perde gordura.",
      },
      {
        nome: "Suba a carga quando completar as séries",
        detalhe: "Progressão de carga mantém o metabolismo alto.",
      },
    ],
  },
];

export const PLANO_SEMANAL_CARDIO: DiaCardio[] = [
  { dia: "SEG", label: "Descanso", cardio: "Caminhada 30 min", dica: "Comece a semana em movimento" },
  { dia: "TER", label: "Treino", cardio: "10 min de esteira pós-treino", dica: "Aproveite o treino de perna" },
  { dia: "QUA", label: "Descanso", cardio: "20 min de bicicleta", dica: "Cardio leve no dia de descanso" },
  { dia: "QUI", label: "Treino", cardio: "10 min de escada pós-treino", dica: "Queima extra sem atrapalhar a recuperação" },
  { dia: "SEX", label: "Treino", cardio: "20 min elíptico pós-treino", dica: "Finalize a semana forte" },
  { dia: "SAB", label: "Descanso", cardio: "HIIT 20 min ou 45 min caminhada", dica: "Dia livre do treino = dia ideal para cardio mais longo" },
  { dia: "DOM", label: "Descanso", cardio: "Caminhada leve 20–30 min", dica: "Recuperação ativa. Não fique parado." },
];