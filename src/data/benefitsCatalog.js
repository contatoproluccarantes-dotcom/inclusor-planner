// Catálogo de benefícios, direitos e isenções para PcD no Brasil.
// Filtrado e ordenado pelo perfil do usuário (estado, deficiência, renda, etc.)

export const BENEFIT_CATEGORIES = [
  { id: "assistencia_social", label: "Assistência Social", icon: "🤝" },
  { id: "isensoes_fiscais", label: "Isenções Fiscais", icon: "💰" },
  { id: "mobilidade", label: "Mobilidade e Transporte", icon: "🚗" },
  { id: "saude", label: "Saúde e Reabilitação", icon: "🏥" },
  { id: "educacao", label: "Educação e Inclusão Escolar", icon: "🎓" },
  { id: "trabalho", label: "Trabalho e Autonomia", icon: "💼" },
  { id: "protecao_futura", label: "Proteção Futura", icon: "🛡️" },
  { id: "estadual_municipal", label: "Benefícios Estaduais e Municipais", icon: "🏛️" },
];

export const STATUS_OPTIONS = [
  { id: "nao_visto", label: "Ainda não visto", color: "text-muted-foreground", bg: "bg-muted" },
  { id: "ja_uso", label: "Já uso", color: "text-green-700", bg: "bg-green-100 border-green-300" },
  { id: "quero_solicitar", label: "Quero solicitar", color: "text-purple-700", bg: "bg-purple-100 border-purple-300" },
  { id: "nao_se_aplica", label: "Não se aplica", color: "text-gray-600", bg: "bg-gray-100 border-gray-300" },
  { id: "em_analise", label: "Em análise", color: "text-yellow-700", bg: "bg-yellow-100 border-yellow-300" },
  { id: "concedido", label: "Concedido", color: "text-green-700", bg: "bg-green-100 border-green-300" },
  { id: "negado", label: "Negado", color: "text-red-700", bg: "bg-red-100 border-red-300" },
  { id: "aguardando_documentos", label: "Aguardando documentos", color: "text-orange-700", bg: "bg-orange-100 border-orange-300" },
];

const IPVA_STATES = {
  SP: "Isenção de 100% do IPVA para PcD em São Paulo.",
  RJ: "Isenção de IPVA para PcD no Rio de Janeiro.",
  MG: "Isenção de IPVA para PcD em Minas Gerais.",
  BA: "Isenção de IPVA para PcD na Bahia.",
  RS: "Isenção de IPVA para PcD no Rio Grande do Sul.",
  PR: "Isenção de IPVA para PcD no Paraná.",
  SC: "Isenção de IPVA para PcD em Santa Catarina.",
  PE: "Isenção de IPVA para PcD em Pernambuco.",
  CE: "Isenção de IPVA para PcD no Ceará.",
  DF: "Isenção de IPVA para PcD no Distrito Federal.",
  GO: "Isenção de IPVA para PcD em Goiás.",
};

export const BENEFITS = [
  {
    id: "bpc_loas",
    title: "BPC/LOAS para pessoa com deficiência",
    micro: "Renda mensal de um salário mínimo para quem não consegue trabalhar e tem renda familiar baixa.",
    category: "assistencia_social",
    saiba_mais: "O Benefício de Prestação Continuada (BPC) é garantido pela Lei Orgânica da Assistência Social (LOAS). Ele paga um salário mínimo por mês à pessoa com deficiência que não tem条件 de prover a própria manutenção e cuja família tem renda per capita abaixo de 1/4 do salário mínimo. Não é necessário ter contribuído ao INSS.",
    como_solicitar: {
      passos: [
        "Agende um atendimento no INSS pelo site ou telefone 135.",
        "Leve laudo médico que comprove a deficiência e o grau de limitação.",
        "Comprove a renda familiar com documentos de todos os moradores da casa.",
        "O INSS avalia o grau de deficiência e a renda da família.",
        "Se aprovado, o benefício começa a ser pago no mês seguinte.",
      ],
      documentos: [
        "Documento de identidade e CPF",
        "Laudo médico atualizado (com CID e grau de deficiência)",
        "Comprovante de renda de todos os moradores (contracheque, carteira de trabalho, etc.)",
        "Comprovante de endereço",
        "Cartão do NIS se tiver CadÚnico",
      ],
      onde: "INSS — agende pelo site gov.br ou telefone 135",
      links: ["https://www.gov.br/inss/pt-br", "https://www.gov.br/mds/pt-br/assuntos/assistencia-social/beneficios-assistenciais/bpc"],
      observacoes: "A elegibilidade depende da renda per capita da família e do grau de deficiência avaliado por perícia médica do INSS. A aprovação não é automática.",
    },
    eligible: (p) => {
      const income = p.family_income;
      if (income != null && income <= 2600) return true;
      if (income != null && income > 5200) return false;
      return null;
    },
    priority: (p) => {
      const income = p.family_income || 0;
      if (income > 0 && income <= 2600) return 5;
      if (income > 0 && income <= 4000) return 3;
      return 2;
    },
  },
  {
    id: "auxilio_inclusao",
    title: "Auxílio-inclusão para pessoa com deficiência",
    micro: "Renda extra mensal para quem recebe BPC e começa a trabalhar de forma formal.",
    category: "trabalho",
    saiba_mais: "O auxílio-inclusão é um benefício mensal para a pessoa com deficiência que já recebia o BPC e passa a exercer atividade remunerada. Ele serve como incentivo para que a pessoa com deficiência entre ou permaneça no mercado de trabalho formal, sem perder todo o apoio financeiro de uma vez.",
    como_solicitar: {
      passos: [
        "Já deve estar recebendo o BPC/LOAS.",
        "Comece a trabalhar de forma formal (com carteira assinada).",
        "O INSS avalia se você ainda tem direito ao auxílio-inclusão.",
        "O benefício é concedido por até 2 anos e pode ser renovado.",
      ],
      documentos: [
        "Documento de identidade e CPF",
        "Carteira de trabalho com anotação do novo emprego",
        "Laudo médico atualizado",
      ],
      onde: "INSS — site gov.br ou telefone 135",
      links: ["https://www.gov.br/inss/pt-br"],
      observacoes: "O auxílio-inclusão depende de a pessoa já receber o BPC e começar a trabalhar formalmente. A avaliação é feita pelo INSS.",
    },
    eligible: (p) => p.receives_bpc === true ? true : null,
    priority: (p) => p.receives_bpc === true ? 4 : 2,
  },
  {
    id: "isencao_ipi",
    title: "Isenção de IPI na compra de carro novo",
    micro: "Compre um carro novo sem pagar o imposto IPI, se a deficiência justificar.",
    category: "isensoes_fiscais",
    saiba_mais: "Pessoas com deficiência têm direito à isenção do IPI na compra de veículo automotor novo, desde que a deficiência justifique o benefício. O veículo deve ser adaptado e não pode ser vendido por 2 anos. O desconto pode chegar a milhares de reais.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência e a necessidade do veículo adaptado.",
        "Solicite a isenção na Receita Federal (para IPI).",
        "Com a autorização, escolha o veículo e a concessionária aplica o desconto.",
        "Adapte o veículo conforme a necessidade (se aplicável).",
      ],
      documentos: [
        "Laudo médico com CID e descrição da deficiência",
        "Documento de identidade e CPF",
        "Comprovante de endereço",
        "CNH adaptada (se motorista) ou documento do condutor (se não dirigir)",
      ],
      onde: "Receita Federal (IPI) + concessionária",
      links: ["https://www.gov.br/receitafederal/pt-br"],
      observacoes: "A isenção de IPI é federal e vale em todo o Brasil. O veículo não pode ser vendido por 2 anos. A elegibilidade depende do tipo e grau de deficiência avaliado no laudo.",
    },
    eligible: (p) => p.vehicle_interest === true ? true : null,
    priority: (p) => p.vehicle_interest === true ? 5 : 2,
  },
  {
    id: "isencao_ipva",
    title: "Isenção de IPVA no seu estado",
    micro: "Não pague (ou pague menos) IPVA no seu estado, conforme a lei local.",
    category: "isensoes_fiscais",
    saiba_mais: (p) => IPVA_STATES[p.state] || "A maioria dos estados brasileiros oferece isenção total ou parcial de IPVA para pessoas com deficiência. As regras variam por estado, incluindo tipo de deficiência, limite de renda e potência do veículo.",
    como_solicitar: {
      passos: [
        "Confirme a regra do seu estado na Secretaria da Fazenda local.",
        "Obtenha laudo médico que comprove a deficiência.",
        "Solicite a isenção na Secretaria da Fazenda estadual.",
        "Renove anualmente conforme as regras do estado.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Documento do veículo (CRV/CRLV)",
        "Documento de identidade e CPF",
        "Comprovante de renda (alguns estados exigem)",
      ],
      onde: "Secretaria da Fazenda do seu estado",
      links: ["https://www.gov.br/pt-br/servicos/obter-isencao-de-ipva-para-pcd"],
      observacoes: "As regras de IPVA variam por estado. Alguns exigem comprovação de renda, outros não. O tipo de deficiência e a adaptação do veículo também são avaliados. Consulte sempre a legislação vigente do seu estado.",
    },
    eligible: (p) => p.state ? true : null,
    priority: (p) => p.vehicle_interest === true ? 5 : 3,
  },
  {
    id: "isencao_icms",
    title: "Isenção de ICMS na compra de carro",
    micro: "Desconto adicional de ICMS na compra de veículo para PcD.",
    category: "isensoes_fiscais",
    saiba_mais: "Além do IPI, é possível obter isenção de ICMS na compra de veículo novo para PcD. O benefício é concedido pelo estado e tem limite de renda. Combinado com a isenção de IPI, o desconto pode ser muito significativo.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência.",
        "Comprove a renda familiar (há limite por estado).",
        "Solicite a isenção na Secretaria da Fazenda do seu estado.",
        "Com a autorização, a concessionária aplica o desconto.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Comprovante de renda familiar",
        "Documento de identidade e CPF",
        "Comprovante de endereço",
      ],
      onde: "Secretaria da Fazenda do seu estado",
      links: ["https://www.gov.br/pt-br"],
      observacoes: "A isenção de ICMS geralmente tem limite de renda familiar. As regras variam por estado. A elegibilidade depende da avaliação da Secretaria da Fazenda.",
    },
    eligible: (p) => p.vehicle_interest === true ? null : null,
    priority: (p) => p.vehicle_interest === true ? 4 : 2,
  },
  {
    id: "isencao_iof",
    title: "Isenção de IOF em financiamento de veículo",
    micro: "Financie um carro sem pagar IOF, se for PcD.",
    category: "isensoes_fiscais",
    saiba_mais: "Ao financiar um veículo adaptado para PcD, é possível obter isenção do IOF (Imposto sobre Operações Financeiras), reduzindo o custo total do financiamento.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência.",
        "Solicite a isenção de IOF no banco ao financiar.",
        "Apresente a documentação de isenção de IPI (se aplicável).",
      ],
      documentos: [
        "Laudo médico com CID",
        "Documento de identidade e CPF",
        "Autorização de isenção de IPI (se aplicável)",
      ],
      onde: "Banco onde vai financiar o veículo",
      links: ["https://www.gov.br/receitafederal/pt-br"],
      observacoes: "A isenção de IOF é concedida no momento do financiamento. O banco avalia a documentação. Vale apenas para veículos adaptados para PcD.",
    },
    eligible: (p) => p.vehicle_interest === true ? null : null,
    priority: (p) => p.vehicle_interest === true ? 3 : 1,
  },
  {
    id: "cartao_estacionamento",
    title: "Cartão de estacionamento para PcD",
    micro: "Estacione em vagas exclusivas e com benefícios em todo o país.",
    category: "mobilidade",
    saiba_mais: "O Cartão de Estacionamento para Pessoa com Deficiência dá direito a usar vagas exclusivas em via pública e em estacionamentos. É um cartão físico com identificação da pessoa e validade determinada pelo município.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência e a necessidade de mobilidade reduzida.",
        "Solicite o cartão na Prefeitura ou órgão de trânsito do município.",
        "Retire o cartão físico e use no painel do veículo.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Documento de identidade e CPF",
        "Comprovante de endereço",
        "Foto 3x4 (em alguns municípios)",
      ],
      onde: "Prefeitura municipal ou órgão de trânsito (DET ran, prefeitura)",
      links: ["https://www.gov.br/pt-br"],
      observacoes: "O cartão é pessoal e intransferível. A validade varia por município. É necessário renovar conforme a regra local.",
    },
    eligible: () => true,
    priority: () => 4,
  },
  {
    id: "passe_livre_intermunicipal",
    title: "Passe livre em transporte intermunicipal",
    micro: "Gratuidade ou desconto em ônibus intermunicipais e interestaduais.",
    category: "mobilidade",
    saiba_mais: "Pessoas com deficiência têm direito a gratuidade ou desconto em transporte intermunicipal e interestadual. Para viagens interestaduais, é necessário solicitar com antecedência. As regras variam conforme o tipo de deficiência e o grau.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência.",
        "Solicite o passe livre na empresa de transporte ou órgão estadual.",
        "Para viagens interestaduais, reserve com pelo menos 3 dias de antecedência.",
      ],
      documentos: [
        "Laudo médico com CID e grau de deficiência",
        "Documento de identidade com foto",
        "Comprovante de renda (alguns estados exigem para gratuidade total)",
      ],
      onde: "Empresa de transporte ou agência reguladora estadual",
      links: ["https://www.gov.br/pt-br/servicos/solicitar-passagem-gratuita-para-pessoa-com-deficiencia"],
      observacoes: "A gratuidade pode ser total ou parcial (50%) dependendo do grau de deficiência e da renda. Viagens interestaduais exigem reserva antecipada. A elegibilidade é avaliada caso a caso.",
    },
    eligible: () => true,
    priority: (p) => (p.concerns_education || p.concerns_adult_care) ? 4 : 3,
  },
  {
    id: "transporte_municipal",
    title: "Transporte acessível no município",
    micro: "Gratuidade ou tarifa reduzida em transporte público municipal.",
    category: "mobilidade",
    saiba_mais: "A maioria dos municípios brasileiros oferece gratuidade ou tarifa reduzida em transporte público para pessoas com deficiência. O benefício é emitido pela Prefeitura e geralmente vinculado a um cartão de transporte.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência.",
        "Solicite o cartão de gratuidade na Prefeitura ou empresa de transporte.",
        "Retire o cartão e use nos ônibus/metrô do município.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Documento de identidade com foto e CPF",
        "Comprovante de endereço",
        "Foto para o cartão",
      ],
      onde: "Prefeitura municipal ou empresa de transporte público local",
      links: ["https://www.gov.br/pt-br"],
      observacoes: "As regras variam por município. Algumas cidades exigem comprovação de renda para gratuidade total. Consulte a Prefeitura local.",
    },
    eligible: () => true,
    priority: (p) => p.concerns_adult_care ? 4 : 3,
  },
  {
    id: "reabilitacao_profissional",
    title: "Reabilitação profissional no INSS",
    micro: "Programa gratuito do INSS para ajudar a pessoa com deficiência a voltar ao trabalho.",
    category: "saude",
    saiba_mais: "O INSS oferece reabilitação profissional gratuita para pessoas que tiveram sua capacidade de trabalho reduzida por deficiência ou doença. O programa inclui avaliação, orientação profissional, cursos e encaminhamento para o mercado de trabalho.",
    como_solicitar: {
      passos: [
        "Agende um atendimento no INSS pelo telefone 135 ou site gov.br.",
        "Leve laudo médico e histórico profissional.",
        "O INSS avalia se a pessoa se enquadra no programa.",
        "Se aprovada, participa do programa de reabilitação.",
      ],
      documentos: [
        "Documento de identidade e CPF",
        "Laudo médico atualizado",
        "Carteira de trabalho",
        "Comprovante de endereço",
      ],
      onde: "INSS — telefone 135 ou site gov.br",
      links: ["https://www.gov.br/inss/pt-br"],
      observacoes: "A reabilitação profissional é para quem já contribuiu ao INSS ou tem vínculo. A avaliação de elegibilidade é feita pelo INSS.",
    },
    eligible: (p) => (p.person_works === true || (p.child_age != null && p.child_age >= 14)) ? null : null,
    priority: (p) => p.concerns_adult_care ? 4 : 2,
  },
  {
    id: "atendimento_sus",
    title: "Atendimento na rede pública de saúde (SUS/CADS)",
    micro: "Terapias, consultas e atendimentos gratuitos na rede pública.",
    category: "saude",
    saiba_mais: "A rede pública de saúde (SUS) oferece atendimentos gratuitos para PcD, incluindo terapias (fisioterapia, fonoaudiologia, terapia ocupacional), consultas com especialistas, distribuição de medicamentos e órteses/próteses. Alguns estados têm Centros de Atenção à Saúde (CADS) especializados em PcD.",
    como_solicitar: {
      passos: [
        "Cadastre-se no SUS (Cartão SUS) se ainda não tiver.",
        "Procure a Unidade Básica de Saúde (UBS) mais próxima.",
        "Solicite encaminhamento para especialidades conforme a necessidade.",
        "Em estados com CADS, procure o centro especializado em PcD.",
      ],
      documentos: [
        "Documento de identidade",
        "Cartão do SUS",
        "Laudo médico com CID",
        "Comprovante de endereço",
      ],
      onde: "UBS mais próxima / CADS (se houver no estado)",
      links: ["https://www.gov.br/saude/pt-br"],
      observacoes: "O atendimento no SUS é gratuito, mas pode ter fila de espera. A disponibilidade de especialidades varia por região. O CADS atende conforme a deficiência e o estado.",
    },
    eligible: () => true,
    priority: (p) => (p.therapy_costs && p.therapy_costs > 0) ? 4 : 3,
  },
  {
    id: "acompanhamento_escolar",
    title: "Acompanhamento e apoio escolar",
    micro: "Direito à educação inclusiva com apoio especializado na escola.",
    category: "educacao",
    saiba_mais: "Toda criança com deficiência tem direito à educação inclusiva. As escolas públicas devem oferecer apoio especializado (professor de apoio, mediador, adaptação curricular) e as escolas particulares também têm obrigações legais. O plano individual de ensino é um direito garantido pela Lei Brasileira de Inclusão.",
    como_solicitar: {
      passos: [
        "Obtenha laudo médico que comprove a deficiência.",
        "Na escola, solicite a elaboração do Plano Individual de Ensino (PIE).",
        "Se for escola pública, procure a Secretaria de Educação.",
        "Se necessário, solicite mediador escolar ou professor de apoio.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Documento de identidade do aluno",
        "Histórico escolar",
        "Relatório de profissionais que acompanham (terapeutas, etc.)",
      ],
      onde: "Escola / Secretaria de Educação do município ou estado",
      links: ["https://www.gov.br/mdh/pt-br/assuntos/noticias/lei-brasileira-de-inclusao"],
      observacoes: "O direito à educação inclusiva é garantido por lei, mas a disponibilidade de profissionais de apoio varia por rede de ensino. A família pode e deve exigir o cumprimento da Lei Brasileira de Inclusão.",
    },
    eligible: (p) => (p.concerns_education === true || p.child_age != null) ? true : null,
    priority: (p) => p.concerns_education === true ? 5 : 3,
  },
  {
    id: "transporte_escolar",
    title: "Transporte escolar acessível",
    micro: "Transporte gratuito e adaptado para ir e voltar da escola.",
    category: "educacao",
    saiba_mais: "Alunos com deficiência têm direito a transporte escolar gratuito e adaptado, oferecido pela rede pública de ensino. O transporte deve garantir acesso seguro e adequado à escola, conforme a Lei Brasileira de Inclusão.",
    como_solicitar: {
      passos: [
        "Matricule o aluno na escola da rede pública.",
        "Solicite o transporte escolar na Secretaria de Educação.",
        "Apresente o laudo médico e a necessidade de adaptação.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Comprovante de matrícula escolar",
        "Documento de identidade do aluno",
        "Comprovante de endereço",
      ],
      onde: "Secretaria de Educação do município ou estado",
      links: ["https://www.gov.br/mdh/pt-br"],
      observacoes: "O transporte escolar acessível é um direito na rede pública. A disponibilidade e o tipo de adaptação variam por município. A família deve solicitar formalmente.",
    },
    eligible: (p) => (p.concerns_education === true || p.child_age != null) ? true : null,
    priority: (p) => p.concerns_education === true ? 4 : 2,
  },
  {
    id: "lei_cotas_pcd",
    title: "Lei de cotas para PcD nas empresas",
    micro: "Empresas com mais de 100 funcionários devem contratar PcD.",
    category: "trabalho",
    saiba_mais: "Empresas com 100 ou mais funcionários são obrigadas por lei a preencher de 2% a 5% dos cargos com pessoas com deficiência. A cota varia conforme o tamanho da empresa. Isso garante oportunidades de trabalho formal para pessoas com deficiência.",
    como_solicitar: {
      passos: [
        "Prepare seu currículo e documentos.",
        "Cadastre-se no SINE (Sistema Nacional de Emprego) como PcD.",
        "Procure empresas que participam da lei de cotas.",
        "Em alguns estados, há programas estaduais de inclusão no trabalho.",
      ],
      documentos: [
        "Documento de identidade e CPF",
        "Laudo médico com CID",
        "Carteira de trabalho",
        "Currículo atualizado",
      ],
      onde: "SINE / agências de emprego / sites de vagas PcD",
      links: ["https://www.gov.br/pt-br/servicos/cadastrar-curriculo-no-sine"],
      observacoes: "A contratação pela lei de cotas depende da vaga e da qualificação do candidato. O laudo médico é necessário para comprovar a deficiência.",
    },
    eligible: (p) => (p.child_age != null && p.child_age >= 16) ? true : null,
    priority: (p) => p.concerns_adult_care === true ? 4 : 2,
  },
  {
    id: "aposentadoria_invalidez",
    title: "Aposentadoria por invalidez",
    micro: "Aposentadoria para quem não pode mais trabalhar por deficiência ou doença.",
    category: "trabalho",
    saiba_mais: "Quem contribuiu ao INSS e ficou incapacitado para o trabalho por deficiência ou doença pode ter direito à aposentadoria por invalidez (hoje chamada de benefício por incapacidade permanente). O valor depende das contribuições feitas.",
    como_solicitar: {
      passos: [
        "Agende uma perícia médica no INSS (site gov.br ou telefone 135).",
        "Leve laudo médico que comprove a incapacidade permanente.",
        "O INSS avalia a capacidade de trabalho.",
        "Se aprovada, o benefício começa a ser pago.",
      ],
      documentos: [
        "Documento de identidade e CPF",
        "Carteira de trabalho (comprovando contribuições)",
        "Laudo médico detalhado com CID e descrição da incapacidade",
        "Exames que comprovem a condição",
      ],
      onde: "INSS — site gov.br ou telefone 135",
      links: ["https://www.gov.br/inss/pt-br"],
      observacoes: "A aposentadoria por invalidez exige contribuições anteriores ao INSS e incapacidade permanente avaliada por perícia médica. Não é automática.",
    },
    eligible: (p) => p.person_works === true ? null : null,
    priority: (p) => p.concerns_adult_care === true ? 3 : 1,
  },
  {
    id: "curatela_tomada_apoiada",
    title: "Curatela e tomada de decisão apoiada",
    micro: "Proteção legal para garantir que a pessoa apoiada seja cuidada no futuro.",
    category: "protecao_futura",
    saiba_mais: "A Lei Brasileira de Inclusão criou a tomada de decisão apoiada (para quem consegue decidir com ajuda) e a curatela (para quem não consegue decidir sozinho). São instrumentos legais que garantem que a pessoa com deficiência seja protegida e representada em decisões importantes.",
    como_solicitar: {
      passos: [
        "Consulte um advogado ou a Defensoria Pública.",
        "Avalie se a pessoa precisa de tomada de decisão apoiada ou curatela.",
        "Protocolize o pedido no juízo competente.",
        "O juiz avalia e nomeia o apoiador ou curador.",
      ],
      documentos: [
        "Laudo médico que comprove a necessidade",
        "Documentos pessoais da pessoa apoiada e do apoiador/curador",
        "Comprovante de residência",
      ],
      onde: "Fórum / Defensoria Pública / advogado particular",
      links: ["https://www.gov.br/mdh/pt-br/assuntos/noticias/lei-brasileira-de-inclusao"],
      observacoes: "A tomada de decisão apoiada é preferível à curatela quando a pessoa consegue decidir com ajuda. A curatela é mais restritiva. A decisão é judicial e depende de avaliação caso a caso.",
    },
    eligible: (p) => (p.care_intensity === "intenso" || p.concerns_adult_care === true) ? true : null,
    priority: (p) => p.concerns_adult_care === true ? 4 : 2,
  },
  {
    id: "carta_intencoes",
    title: "Carta de intenções",
    micro: "Documento para garantir que seus cuidados cheguem à pessoa apoiada no futuro.",
    category: "protecao_futura",
    saiba_mais: "A carta de intenções é um documento (não obrigatório, mas muito recomendado) onde os pais descrevem todos os cuidados, rotinas, preferências e desejos sobre o futuro da pessoa com deficiência. Ela serve de guia para quem vai assumir o cuidado caso os pais faltem.",
    como_solicitar: {
      passos: [
        "Escreva a carta descrevendo rotinas, preferências, cuidados médicos, terapias, escola e desejos futuros.",
        "Inclua informações sobre medicamentos, profissionais de confiança e rede de apoio.",
        "Guarde a carta junto com o testamento e documentos importantes.",
        "Revise periodicamente para manter atualizada.",
      ],
      documentos: [
        "Documento escrito à mão ou digitado e assinado",
        "Pode ser arquivado junto com testamento e documentos pessoais",
      ],
      onde: "Pode ser feita em casa, sem necessidade de registro em cartório (mas pode ser registrada se desejar)",
      links: ["https://www.gov.br/mdh/pt-br"],
      observacoes: "A carta de intenções não tem força de lei, mas é um guia fundamental para quem vai assumir o cuidado. Recomendada principalmente para famílias que pensam no pós-pais.",
    },
    eligible: (p) => p.concerns_retirement === true ? true : null,
    priority: (p) => p.concerns_retirement === true ? 4 : 2,
  },
  {
    id: "isencao_ir",
    title: "Isenção de Imposto de Renda",
    micro: "Rendimentos por deficiência podem ser isentos de IR.",
    category: "isensoes_fiscais",
    saiba_mais: "Alguns rendimentos recebidos por pessoa com deficiência são isentos de Imposto de Renda, como aposentadoria por invalidez, pensão por invalidez e BPC/LOAS. A isenção depende do tipo de rendimento e da comprovação da deficiência.",
    como_solicitar: {
      passos: [
        "Na declaração do IR, informe os rendimentos isentos na seção correta.",
        "Anexe laudo médico que comprove a deficiência (se solicitado).",
        "Mantenha a documentação comprobatória por 5 anos.",
      ],
      documentos: [
        "Laudo médico com CID",
        "Comprovantes dos rendimentos recebidos",
        "Documento de identidade e CPF",
      ],
      onde: "Receita Federal — na declaração anual do IR",
      links: ["https://www.gov.br/receitafederal/pt-br"],
      observacoes: "A isenção de IR depende do tipo de rendimento e da comprovação da deficiência. Nem todos os rendimentos são isentos. Consulte um contador ou a Receita Federal.",
    },
    eligible: (p) => (p.has_benefits === true || p.person_works === true) ? null : null,
    priority: (p) => p.has_benefits === true ? 3 : 1,
  },
];

export function getEligibleBenefits(plan) {
  if (!plan) return [];
  return BENEFITS.map((b) => {
    const eligible = b.eligible(plan);
    const priority = b.priority(plan) || 2;
    return { ...b, eligible, priority };
  }).sort((a, b) => b.priority - a.priority);
}

export function getKnownCount(statuses) {
  if (!statuses || statuses.length === 0) return 0;
  return statuses.filter((s) => s.status && s.status !== "nao_visto").length;
}

export function getStatusLabel(statusId) {
  const s = STATUS_OPTIONS.find((o) => o.id === statusId);
  return s ? s.label : "Ainda não visto";
}

export function getStatusStyle(statusId) {
  const s = STATUS_OPTIONS.find((o) => o.id === statusId);
  return s ? s : STATUS_OPTIONS[0];
}