// =========================================================
// DADOS DOS PROJETOS: a única parte que você precisa editar.
// A chave ("vihva", "bsfood"...) é o id usado no link: projeto.html?id=vihva
// Campo vazio ou apagado não aparece na página.
//
// Campos opcionais para detalhar mais:
//   papel: "Desenvolvedor...", duracao: "3 meses", status: "Concluído",
//   problema / processo / solucao / desafios / aprendizados: ["parágrafo"],
//   resultados: ["item"],
//   galeria: ["assets/images/tela-1.webp"],
//   site: "https://..."
//
// capa: como o projeto aparece no card de "Outros projetos"
//   texto: nome em código que aparece na capa, ex.: "<Vihva />"
//   tom: "clara" ou "escura" (sem tom = azul claro)
//   imagem: prévia mostrada no hover; sem ela usa a "tela" como logo
// =========================================================

const PROJETOS = {
  bsfood: {
    capa: {
      texto: "<Bsfood />",
      tom: "clara",
      imagem: "assets/images/BsFood SaaS.webp",
    },
    tipo: "Plataforma SaaS",
    titulo: "Bsfood Subscription Platform",
    contexto:
      "Projeto desenvolvido no contexto profissional da Build Solutions, com foco na apresentação e contratação do BsFood como serviço por assinatura.",
    resumo:
      "Plataforma SaaS criada para apresentar o BsFood e permitir que clientes conheçam a solução, contratem o serviço e gerenciem sua assinatura. O projeto reúne uma interface responsiva, comunicação entre front-end e back-end e integração com a Stripe para viabilizar pagamentos recorrentes. A proposta é concentrar em uma única experiência o acesso às informações do produto e o fluxo de contratação, desde a apresentação da plataforma até a adesão ao plano.",
    sobre: [
      "Desenvolvimento de uma plataforma SaaS com interface responsiva, integração de pagamentos recorrentes via Stripe e comunicação entre front-end e back-end.",
    ],
    funcionalidades: [
      "Apresentação do produto",
      "Contratação e assinatura",
      "Pagamentos recorrentes com Stripe",
    ],
    tags: ["Next.js", "NestJS", "Stripe", "TypeScript", "MySQL"],
    tela: "assets/images/BsFood SaaS Icon.webp",
  },

  "forca-de-vendas": {
    capa: {
      texto: "{ API }",
      imagem: "assets/images/ForcaDeVendas.webp",
    },
    tipo: "API REST",
    papel: "Desenvolvedor full stack júnior",
    processo: [
      "No back-end, desenvolvi e mantive a API REST em C# que dava suporte ao aplicativo mobile.",
      "Trabalhei com banco de dados MySQL e usei o Postman para testar e validar endpoints.",
    ],
    titulo: "BS Força de Vendas",
    contexto:
      "Projeto desenvolvido durante minha atuação na Build Solutions, dando suporte aos recursos e às operações de um aplicativo mobile de força de vendas.",
    resumo:
      "API REST desenvolvida em C# para atender à comunicação entre o aplicativo mobile de força de vendas e sua estrutura de back-end. O trabalho envolveu o desenvolvimento e a manutenção dos endpoints responsáveis por disponibilizar os dados e apoiar as operações realizadas pelo aplicativo, utilizando MySQL para persistência das informações. Também utilizei o Postman para realizar requisições, testar respostas e validar o comportamento dos endpoints durante o desenvolvimento e a manutenção da API.",
    tags: ["C#", "API REST", "MySQL", "Postman"],
    tela: "assets/images/ForcaDeVendas Icon.webp",
  },

  vihva: {
    capa: {
      texto: "<Vihva />",
      tom: "escura",
    },
    tipo: "Aplicativo mobile",
    titulo: "Vihva",
    contexto:
      "Trabalho de Conclusão de Curso desenvolvido na ETEC, com a proposta de criar uma solução mobile voltada ao acompanhamento e ao gerenciamento da saúde.",
    resumo:
      "Aplicativo Android concebido como uma solução para reunir ferramentas relacionadas ao cuidado e ao acompanhamento da saúde em um único ambiente. A proposta do Vihva é facilitar o acesso do usuário a recursos de gerenciamento, oferecendo uma experiência mobile centralizada e de uso intuitivo. O projeto foi desenvolvido com Kotlin e Firebase e serviu como parte do ecossistema Vihva, que também inclui soluções complementares para acompanhamento médico.",
    sobre: [
      "Desenvolvido para centralizar ferramentas de acompanhamento e cuidado em um só lugar.",
    ],
    tags: ["Kotlin", "Firebase"],
    tela: "assets/images/Vihva Logo.webp",
    fundoTela: "#3b6085",
    repositorio: "https://github.com/Pedrolbtb/Vihva-app",
  },

  "medical-center": {
    capa: {
      texto: "<Vihva - Medical Center />",
    },
    tipo: "Plataforma web",
    titulo: "Vihva - Medical Center",
    contexto:
      "Trabalho de Conclusão de Curso desenvolvido na ETEC como parte do ecossistema Vihva, complementando o aplicativo Android com uma plataforma direcionada aos profissionais de saúde.",
    resumo:
      "Plataforma web criada para auxiliar médicos no acompanhamento de pacientes com doenças crônicas. Integrada ao aplicativo Android Vihva, a solução permite consultar informações relacionadas à evolução da saúde dos pacientes e oferece um espaço de apoio ao acompanhamento contínuo. A proposta é aproximar as informações registradas pelo paciente do acompanhamento realizado pelos profissionais, contribuindo para um atendimento mais organizado, personalizado e consistente.",
    sobre: [
      "Integrada ao aplicativo Android Vihva, permite monitorar a evolução da saúde dos pacientes.",
      "Facilita o acesso a informações importantes e contribui para um atendimento mais personalizado, contínuo e eficiente.",
    ],
    funcionalidades: [
      "Acompanhamento de pacientes",
      "Monitoramento da evolução da saúde",
      "Integração com o app Vihva",
    ],
    tags: ["TypeScript", "React", "Firebase"],
    tela: "assets/images/Vihva Medical Center.webp",
    fundoTela: "#65a9c9",
    repositorio: "https://github.com/BuenoSamu/Vihva_Medical_Center",
  },

  "vihva-watch": {
    capa: {
      texto: "<Vihva - Watch />",
      tom: "clara",
    },
    tipo: "Aplicativo",
    titulo: "Vihva - Watch",
    contexto:
      "Projeto acadêmico desenvolvido na ETEC como parte do ecossistema Vihva, com foco no acompanhamento de atividades de corrida e caminhada.",
    resumo:
      "Aplicativo desenvolvido para apoiar o gerenciamento de corridas e caminhadas, reunindo em uma interface mobile ferramentas voltadas ao controle dos percursos e à organização dessas atividades. A proposta é tornar esse acompanhamento mais simples e acessível, permitindo que o usuário utilize uma solução dedicada para consultar e gerenciar suas atividades. O projeto faz parte do conjunto de soluções Vihva desenvolvidas durante o Trabalho de Conclusão de Curso.",
    sobre: [
      "Com uma interface intuitiva, o aplicativo reúne ferramentas para simplificar o controle dos percursos, garantindo praticidade na rotina dos usuários.",
    ],
    tags: ["Kotlin", "Firebase"],
    tela: "assets/images/Vihva Watch.webp",
    repositorio: "https://github.com/Pedrolbtb/Vihva-Watch",
  },

  "triagens-api": {
    capa: {
      texto: "<Vihva - Triagens />",
    },
    tipo: "API",
    titulo: "Vihva - Triagens API",
    contexto:
      "Projeto Integrador II, desenvolvido para compor o sistema de atendimentos de pronto-socorro e disponibilizar os serviços de back-end utilizados pela aplicação.",
    resumo:
      "API desenvolvida para dar suporte ao Sistema de Atendimentos de Pronto-Socorro, centralizando operações relacionadas ao registro, à organização e à consulta de informações dos pacientes. Por meio de seus endpoints, a aplicação permite que o sistema envie e recupere os dados necessários para os fluxos de atendimento e triagem. A API funciona como camada de comunicação entre a interface do sistema e os dados, estruturando as operações do back-end e permitindo a integração com o front-end.",
    sobre: [
      "Por meio de seus endpoints, permite registrar, organizar e consultar informações dos pacientes, garantindo a comunicação entre os sistemas.",
    ],
    funcionalidades: [
      "Registro de pacientes",
      "Organização e consulta de informações",
    ],
    tags: ["JavaScript"],
    tela: "assets/icons/logo-vihva-fiel.svg",
    repositorio:
      "https://github.com/BuenoSamu/Sistema-de-Atendimentos-de-Pronto-Socorro-Back-End",
  },

  "triagens-web": {
    capa: {
      texto: "<Vihva - Triagens />",
      tom: "clara",
    },
    tipo: "Interface web (protótipo)",
    titulo: "Vihva - Triagens Web",
    contexto:
      "Projeto Integrador II, desenvolvido como protótipo de interface para o Sistema de Atendimentos de Pronto-Socorro, em conjunto com a API de back-end.",
    resumo:
      "Interface web criada para representar os fluxos de utilização do Sistema de Atendimentos de Pronto-Socorro. O protótipo reúne telas e interações para simular o gerenciamento de atendimentos, o cadastro de pacientes e as etapas de triagem e consulta. Durante a demonstração, utiliza o armazenamento local do navegador para manter os dados simulados, permitindo explorar a experiência e o funcionamento da interface sem depender de uma integração ativa com o back-end.",
    sobre: [
      "O protótipo utiliza armazenamento local no navegador para simular o funcionamento do sistema.",
    ],
    funcionalidades: [
      "Gerenciamento de atendimentos",
      "Cadastro de pacientes",
      "Etapas de triagem e consulta",
    ],
    tags: ["HTML", "CSS", "JavaScript"],
    tela: "assets/icons/logo-vihva-fiel.svg",
    repositorio:
      "https://github.com/luizavidalleao/Sistema-de-Atendimentos-de-Pronto-Socorro-Front-End",
  },

  "smart-news": {
    capa: {
      texto: "<Smart News />",
      tom: "escura",
    },
    tipo: "Sistema de notícias",
    titulo: "Smart News",
    contexto:
      "Projeto acadêmico desenvolvido na disciplina de Tecnologias em TI, com foco na personalização da busca e do consumo de notícias de acordo com os interesses do usuário.",
    resumo:
      "Sistema desenvolvido para facilitar o acompanhamento de notícias relevantes para cada usuário. A partir dos interesses informados, a aplicação busca conteúdos relacionados e utiliza recursos de automação e inteligência artificial para gerar resumos objetivos das notícias encontradas. A integração de serviços como GNews.io, N8N e Gemini compõe o fluxo de obtenção, processamento e síntese das informações, ajudando o usuário a identificar os principais acontecimentos sem precisar percorrer diversos conteúdos individualmente.",
    sobre: [
      "A partir dos interesses informados, realiza buscas por conteúdos relacionados e usa resumos para apresentar as principais informações, reduzindo o tempo para se manter atualizado.",
    ],
    funcionalidades: [
      "Preferências de interesse",
      "Busca de notícias relacionadas",
      "Resumos objetivos",
    ],
    tags: ["React", "Firebase", "N8N", "Gemini", "GNews.io"],
    tela: "assets/icons/SmartNewsTextLogoWhite.svg",
    fundoTela: "#3b6085",
    repositorio: "https://github.com/Vetor07/Tecnologias-em-TI-grupo11",
  },
};
