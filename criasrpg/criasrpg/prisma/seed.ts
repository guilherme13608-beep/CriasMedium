import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { DEFAULT_SKILLS } from "../src/lib/skills-catalog";

const prisma = new PrismaClient();

async function main() {
  const existingUsers = await prisma.user.count();

  if (existingUsers > 0) {
    console.log("Banco de dados já populado. Nenhum registro inicial duplicado.");
    return;
  }

  console.log("Semeando o Grimório da Floresta Encantada (PostgreSQL)...");

  const playerPasswordHash = await bcrypt.hash("floresta123", 10);
  const gmPasswordHash = await bcrypt.hash("mestre123", 10);

  // 1. Conta do Mestre de Jogo (GM)
  await prisma.user.create({
    data: {
      name: "Mestre das Crônicas",
      email: "mestre@grimorio.rpg",
      passwordHash: gmPasswordHash,
      role: "GM",
    },
  });

  // 2. Conta Jogador 1 — Conjurador (Mana)
  const eldarinUser = await prisma.user.create({
    data: {
      name: "Guardião Viajante",
      email: "eldarin@grimorio.rpg",
      passwordHash: playerPasswordHash,
      role: "PLAYER",
    },
  });

  // 3. Conta Jogador 2 — Combatente Marcial (Pontos de Habilidade)
  const bramUser = await prisma.user.create({
    data: {
      name: "Vanguarda de Ferro",
      email: "bram@grimorio.rpg",
      passwordHash: playerPasswordHash,
      role: "PLAYER",
    },
  });

  const eldarinSkills: Record<string, number> = {
    Atletismo: 3,
    Luta: 4,
    Fortitude: 5,
    Acrobacia: 4,
    Furtividade: 7,
    Prestidigitação: 2,
    Pontaria: 8,
    Reflexos: 6,
    Arcanismo: 6,
    História: 3,
    Investigação: 4,
    Natureza: 8,
    Religião: 2,
    Adestramento: 6,
    Intuição: 5,
    Medicina: 4,
    Percepção: 8,
    Sobrevivência: 7,
    Atuação: 1,
    Enganação: 2,
    Intimidação: 3,
    Persuasão: 5,
  };

  const eldarinAcquired = new Set([
    "Furtividade",
    "Pontaria",
    "Arcanismo",
    "Natureza",
    "Percepção",
    "Sobrevivência",
    "Adestramento",
  ]);

  await prisma.character.create({
    data: {
      userId: eldarinUser.id,
      name: "Eldarin Folhaverde",
      origin: "Bosque de Silvanor",
      class: "Guardião Druídico",
      race: "Elfo Silvestre",
      description:
        "Alto e de postura serena, Eldarin traz nos olhos o brilho âmbar das clareiras ao entardecer. Criado sob a copa milenar de Silvanor, jurou proteger o equilíbrio entre os antigos espíritos da mata e os reinos mortais, carregando consigo as marcas rúnicas de um pacto esquecido.",
      level: 5,
      hpCurrent: 68,
      hpMax: 84,
      manaCurrent: 45,
      manaMax: 60,
      secondaryResourceType: "MANA",
      movement: "10,5m",
      defense: 16,
      goldCoins: 245,
      str: 12,
      agi: 17,
      vig: 14,
      int: 15,
      pre: 16,
      skills: {
        create: DEFAULT_SKILLS.map((skill) => ({
          name: skill.name,
          attribute: skill.attribute,
          value: eldarinSkills[skill.name] ?? 0,
          acquired: eldarinAcquired.has(skill.name),
        })),
      },
      inventory: {
        create: [
          {
            name: "Arco Longo de Teixo Ancestral",
            quantity: 1,
            description:
              "Entalhado em madeira viva com runas de vento gravadas em bronze envelhecido.",
            weight: 1.4,
            rarity: "LENDARIO",
            order: 0,
          },
          {
            name: "Aljava com Flechas de Pena de Coruja",
            quantity: 20,
            description: "Flechas silenciosas com pontas forjadas em prata fosca.",
            weight: 0.05,
            rarity: "INCOMUM",
            order: 1,
          },
          {
            name: "Cajado de Raiz Luminosa",
            quantity: 1,
            description:
              "Foco arcano que emana um suave brilho esmeralda na presença de magia antiga.",
            weight: 1.8,
            rarity: "RARO",
            order: 2,
          },
          {
            name: "Poção de Orvalho Restaurador",
            quantity: 3,
            description:
              "Frasco de vidro âmbar que restaura 2d8+4 pontos de Vida ao beber.",
            weight: 0.3,
            rarity: "COMUM",
            order: 3,
          },
          {
            name: "Manto de Musgo Sombrio",
            quantity: 1,
            description:
              "Tecido élfico que se camufla entre folhagens e reduz rastros na mata.",
            weight: 0.9,
            rarity: "MITICO",
            order: 4,
          },
        ],
      },
      abilities: {
        create: [
          {
            name: "Passo das Raízes",
            type: "ACTIVE",
            description:
              "Desliza por terrenos difíceis cobertos de vegetação sem reduzir deslocamento e pode se ocultar como ação bônus.",
            cost: "1 Ação Bônus • 4 Mana",
            resourceCost: 4,
            additionalInfo:
              "Funciona em florestas, pântanos e cavernas musgosas.",
          },
          {
            name: "Olhos da Coruja Ancestral",
            type: "PASSIVE",
            description:
              "Enxerga perfeitamente na penumbra até 18 metros e recebe vantagem em testes de Percepção baseados na audição.",
            cost: "Permanente",
            resourceCost: null,
            additionalInfo: "Herança da linhagem de Silvanor.",
          },
          {
            name: "Vínculo do Coração da Mata",
            type: "SPECIAL",
            description:
              "Invoca o espírito guardião do bosque para conceder +2 de Defesa e regeneração de 5 pontos de Vida por turno durante 3 rodadas.",
            cost: "1x por Descanso Longo • 10 Mana",
            resourceCost: 10,
            additionalInfo:
              "Exige estar em contato direto com solo natural ou madeira viva.",
          },
        ],
      },
      spells: {
        create: [
          {
            name: "Vinhas Aprisionadoras",
            category: "Druidismo",
            spellLevel: "NIVEL_2",
            iconName: "leaf",
            description:
              "Raízes espessas e cipós encantados irrompem do solo em uma área de 6 metros, enredando inimigos e dificultando sua movimentação.",
            manaCost: 8,
            range: "18 metros",
            duration: "Concentração, até 1 minuto",
            castingTime: "1 ação",
            damageOrEffect:
              "Terreno difícil; alvo deve passar em Fortitude ou ficar Imobilizado",
          },
          {
            name: "Seta de Luz Esmeralda",
            category: "Evocação",
            spellLevel: "NIVEL_4",
            iconName: "sparkles",
            description:
              "Dispara um feixe concentrado de energia silvestre pura que atravessa a penumbra e ilumina o alvo com pólen dourado.",
            manaCost: 6,
            range: "24 metros",
            duration: "Instantânea",
            castingTime: "1 ação",
            damageOrEffect:
              "3d6 de dano radiante + alvo não pode se beneficiar de invisibilidade por 1 turno",
          },
          {
            name: "Bálsamo da Seiva Antiga",
            category: "Abjuração",
            spellLevel: "NIVEL_3",
            iconName: "heart",
            description:
              "Um aroma suave de cedro e orvalho envolve um aliado ferido, fechando cortes e dissipando venenos leves.",
            manaCost: 10,
            range: "Toque (ou 9 metros)",
            duration: "Instantânea",
            castingTime: "1 ação bônus",
            damageOrEffect:
              "Restaura 2d8 + modificador de Presença pontos de Vida",
          },
          {
            name: "Véu dos Vaga-lumes",
            category: "Ilusão",
            spellLevel: "NIVEL_6",
            iconName: "feather",
            description:
              "Centenas de partículas luminosas dançam ao redor do conjurador, distorcendo sua silhueta e confundindo ataques inimigos.",
            manaCost: 12,
            range: "Pessoal",
            duration: "10 minutos",
            castingTime: "1 ação",
            damageOrEffect:
              "+3 na Defesa contra ataques à distância e desvantagem para rastreamento visual",
          },
          {
            name: "Sussurro das Folhas",
            category: "Adivinhação",
            spellLevel: "NIVEL_1",
            iconName: "wind",
            description:
              "Escuta ecos de conversas e passos que atravessaram a floresta nas últimas doze horas, revelando rastros ocultos.",
            manaCost: 5,
            range: "30 metros",
            duration: "10 minutos",
            castingTime: "1 minuto (Ritual)",
            damageOrEffect:
              "Revela direção, quantidade aproximada e natureza de criaturas recentes",
          },
          {
            name: "Eclipse da Raiz Profana",
            category: "Necromancia",
            spellLevel: "MAGIA_PROIBIDA",
            iconName: "skull",
            description:
              "Desperta a seiva corrompida sob o solo antigo, drenando o calor de todas as criaturas num raio de 12 metros enquanto sombras escarlates envolvem o conjurador.",
            manaCost: 22,
            range: "12 metros",
            duration: "3 turnos",
            castingTime: "1 ação completa",
            damageOrEffect:
              "6d8 de dano necrótico; exige teste de Vigor para evitar corrupção arcana",
          },
        ],
      },
      traits: {
        create: [
          {
            title: "Voz do Bosque Silencioso",
            category: "Personalidade",
            description:
              "Fala em tom pausado e observa o vento antes de tomar decisões importantes. Raramente age por impulso.",
            order: 0,
          },
          {
            title: "Juramento da Árvore-Mãe",
            category: "Vínculo",
            description:
              "Jamais permite que fogo profano ou corrupção abissal se espalhem por terras vivas sem intervir.",
            order: 1,
          },
          {
            title: "Cicatriz de Seiva Prateada",
            category: "Aparência",
            description:
              "Uma fina linha luminosa percorre o antebraço esquerdo, brilhando suavemente quando conjura magias antigas.",
            order: 2,
          },
        ],
      },
    },
  });

  const bramSkills: Record<string, number> = {
    Atletismo: 8,
    Luta: 9,
    Fortitude: 8,
    Acrobacia: 3,
    Furtividade: 1,
    Prestidigitação: 1,
    Pontaria: 4,
    Reflexos: 5,
    Arcanismo: 0,
    História: 3,
    Investigação: 2,
    Natureza: 4,
    Religião: 3,
    Adestramento: 4,
    Intuição: 5,
    Medicina: 3,
    Percepção: 6,
    Sobrevivência: 6,
    Atuação: 1,
    Enganação: 1,
    Intimidação: 7,
    Persuasão: 4,
  };

  const bramAcquired = new Set([
    "Atletismo",
    "Luta",
    "Fortitude",
    "Intimidação",
    "Percepção",
    "Sobrevivência",
  ]);

  await prisma.character.create({
    data: {
      userId: bramUser.id,
      name: "Bram Escudo-de-Carvalho",
      origin: "Fortaleza da Raiz Antiga",
      class: "Sentinela Marcial",
      race: "Anão da Colina",
      description:
        "Veterano de barba trançada com anéis de bronze e ombros largos como troncos de carvalho. Bram marchou por décadas defendendo as estradas das colinas e acredita que nenhum escudo é mais firme que a lealdade entre companheiros.",
      level: 5,
      hpCurrent: 92,
      hpMax: 110,
      manaCurrent: 12,
      manaMax: 16,
      secondaryResourceType: "ABILITY_POINTS",
      movement: "7,5m",
      defense: 19,
      goldCoins: 410,
      str: 18,
      agi: 12,
      vig: 18,
      int: 10,
      pre: 13,
      skills: {
        create: DEFAULT_SKILLS.map((skill) => ({
          name: skill.name,
          attribute: skill.attribute,
          value: bramSkills[skill.name] ?? 0,
          acquired: bramAcquired.has(skill.name),
        })),
      },
      inventory: {
        create: [
          {
            name: "Machado de Guerra Runado",
            quantity: 1,
            description: "Lâmina pesada de aço escurecido com cabo de carvalho petrificado.",
            weight: 3.2,
            rarity: "ANCESTRAL",
            order: 0,
          },
          {
            name: "Escudo Torre de Bronze Envelhecido",
            quantity: 1,
            description: "Concede cobertura parcial contra projéteis e +2 de Defesa.",
            weight: 4.5,
            rarity: "RARO",
            order: 1,
          },
          {
            name: "Ração de Viagem e Cantil de Hidromel",
            quantity: 4,
            description: "Provisões resistentes para longas marchas na mata.",
            weight: 0.6,
            rarity: "COMUM",
            order: 2,
          },
        ],
      },
      abilities: {
        create: [
          {
            name: "Golpe Quebra-Escudos",
            type: "ACTIVE",
            description:
              "Desfere um golpe devastador que reduz a Defesa do alvo em 2 até o final do próximo turno e causa +2d6 de dano.",
            cost: "1 Ação • 3 Pontos de Habilidade",
            resourceCost: 3,
            additionalInfo: "Requer arma corpo a corpo pesada.",
          },
          {
            name: "Postura do Carvalho Inabalável",
            type: "SPECIAL",
            description:
              "Finca os pés no solo e absorve metade de todo dano físico sofrido até o início do seu próximo turno, impedindo deslocamento forçado.",
            cost: "Reação • 4 Pontos de Habilidade",
            resourceCost: 4,
            additionalInfo: "Também protege um aliado adjacente.",
          },
          {
            name: "Vigor das Montanhas",
            type: "PASSIVE",
            description:
              "Resistência natural contra venenos e +2 em testes de Fortitude contra exaustão.",
            cost: "Permanente",
            resourceCost: null,
            additionalInfo: "Traço ancestral dos anões da colina.",
          },
        ],
      },
      traits: {
        create: [
          {
            title: "Teimosia de Pedra",
            category: "Defeito",
            description:
              "Recusa-se a recuar mesmo quando cercado por inimigos em desvantagem numérica.",
            order: 0,
          },
          {
            title: "Orgulho dos Ferreiros",
            category: "Origem",
            description:
              "Reconhece a qualidade de qualquer arma ou armadura apenas pelo som do metal.",
            order: 1,
          },
        ],
      },
    },
  });

  console.log("Seed concluído!");
  console.log("  Jogador 1 (Mana):       eldarin@grimorio.rpg / floresta123");
  console.log("  Jogador 2 (Habilidades): bram@grimorio.rpg / floresta123");
  console.log("  Mestre de Jogo (GM):    mestre@grimorio.rpg / mestre123");
}

main()
  .catch((error) => {
    console.error("Erro ao executar seed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
