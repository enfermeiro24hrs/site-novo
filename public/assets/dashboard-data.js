export const asset = name => `/assets/dashboard/img/${name}`;

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>'"]/g, character => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;',
  })[character]);
}

export const currency = value => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(Number(value || 0));
export const number = (value, digits = 0) => new Intl.NumberFormat('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(Number(value || 0));
export const formatDate = value => {
  if (!value) return '—';
  const text = String(value);
  if (/^\d{2}\/\d{2}\/\d{4}$/.test(text)) return text;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? text : new Intl.DateTimeFormat('pt-BR', { timeZone: 'UTC' }).format(date);
};
export const formatDocument = value => {
  const digits = String(value || '').replace(/\D/g, '');
  if (digits.length === 11) return digits.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  if (digits.length === 14) return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  return value || '—';
};
export const formatPhone = value => {
  const digits = String(value || '').replace(/\D/g, '');
  return digits.length === 11 ? digits.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3') : (value || '—');
};
export const firstName = value => {
  const first = String(value || '').trim().split(/\s+/)[0].toLocaleLowerCase('pt-BR');
  return first ? first.charAt(0).toLocaleUpperCase('pt-BR') + first.slice(1) : 'Cliente';
};
export const selectedProperty = (data, cdc) => {
  const properties = data?.usuario?.cdcsVinculados || [];
  return properties.find(property => String(property.cdc) === String(cdc)) || properties[0] || {};
};
export const propertyName = property => String(property?.apelido || property?.cidade || 'Imóvel').trim();
export const propertyAddress = property => String(property?.endereco || '').trim() || 'Endereço não informado';
export const consumptionRows = data => [...(data?.consumo || [])].reverse();
export const latestConsumption = data => data?.consumo?.[0] || {};
export const paidBills = data => data?.contasPagas?.contasPagas || [];
export const latestBill = data => paidBills(data)[0] || {};
export const monthAbbreviations = ['JAN', 'FEV', 'MAR', 'ABR', 'MAI', 'JUN', 'JUL', 'AGO', 'SET', 'OUT', 'NOV', 'DEZ'];
export function monthIndex(value) {
  const months = ['JANEIRO', 'FEVEREIRO', 'MARÇO', 'MARCO', 'ABRIL', 'MAIO', 'JUNHO', 'JULHO', 'AGOSTO', 'SETEMBRO', 'OUTUBRO', 'NOVEMBRO', 'DEZEMBRO'];
  return months.indexOf(String(value || '').toLocaleUpperCase('pt-BR'));
}
export function serviceIsActive(data, id) {
  const categories = data?.servicos?.listaServicos || [];
  for (const category of categories) {
    for (const service of category.servicos || []) {
      if (service.id === id) return Boolean(service.ativo);
    }
  }
  return true;
}
export function serviceIsNew(data, id) {
  const categories = data?.servicos?.listaServicos || [];
  for (const category of categories) {
    for (const service of category.servicos || []) {
      if (service.id === id) return Boolean(service.novidade);
    }
  }
  return false;
}

export const relevantServices = [
  { name: '2ª via, pix e parcelamento', route: '/home-logado/historico-de-contas', icon: 'icon-bill.png', id: 5 },
  { name: 'Minhas solicitações', route: '/home-logado/servicos/minhas-solicitacoes', icon: 'icon-bill.png', id: 9 },
  { name: 'Histórico de consumo', route: '/home-logado/historico-de-consumo', icon: 'icon-bill.png', id: null },
  { name: 'Débito automático', route: '/home-logado/servicos/debito-automatico', icon: 'icon-bill.png', id: 4 },
  { name: 'Alterar data de vencimento', route: '/home-logado/servicos/alterar-data-vencimento', icon: 'icon-bill.png', id: 6 },
];

export const serviceCategories = [
  {
    name: 'Mais acessados', image: 'services-mais-acessados.png', alt: 'Mais acessados',
    items: [
      { name: 'Segunda via de conta', route: '/home-logado/historico-de-contas', id: 5 },
      { name: 'Troca de titularidade', route: '/home-logado/servicos/troca-de-titularidade', id: 10 },
      { name: 'Religa', route: '/home-logado/servicos/religa-auto', id: 12 },
      { name: 'Acompanhamento de solicitação', route: '/home-logado/servicos/minhas-solicitacoes', id: 9 },
      { name: 'Notificar vazamento de água e esgoto', route: '/home-logado/servicos/notificar-problema-automated', id: 56 },
      { name: 'Alterar data de vencimento', route: '/home-logado/servicos/alterar-data-vencimento', id: 6 },
      { name: 'Corte a pedido', route: '/home-logado/servicos/corte-a-pedido', id: 52 },
    ],
  },
  {
    name: 'Conta', image: 'services-conta.png', alt: 'Conta',
    items: [
      { name: 'Segunda via de conta', route: '/home-logado/historico-de-contas', id: 5 },
      { name: 'Histórico de consumo', route: '/home-logado/historico-de-consumo', id: null },
      { name: 'Troca de titularidade', route: '/home-logado/servicos/troca-de-titularidade', id: 10 },
      { name: 'Alterar data de vencimento', route: '/home-logado/servicos/alterar-data-vencimento', id: 6 },
      { name: 'Débito automático', route: '/home-logado/servicos/debito-automatico', id: 4 },
      { name: 'Autoleitura', route: '/home-logado/servicos/autoleitura', id: 15 },
      { name: 'Simulador de Tarifa', route: '/home-logado/servicos/simulador-tarifa', id: 55 },
      { name: 'Conta por e-mail', route: '/home-logado/conta-por-email', id: 36 },
    ],
  },
  {
    name: 'Atendimento', image: 'services-atendimento.png', alt: 'Atendimento',
    items: [
      { name: 'Minhas solicitações', route: '/home-logado/servicos/minhas-solicitacoes', id: 9 },
      { name: 'Canais de atendimento', route: '/home-logado/atendimento', id: null },
      { name: 'Notificar vazamento de água e esgoto', route: '/home-logado/servicos/notificar-problema-automated', id: 56 },
      { name: 'Agendar atendimento', route: '/home-logado/servicos/agendamento-presencial', id: 1 },
      { name: 'Religa', route: '/home-logado/servicos/religa-auto', id: 12 },
      { name: 'Corte a pedido', route: '/home-logado/servicos/corte-a-pedido', id: 52 },
      { name: 'Tarifa Social', route: '/home-logado/servicos/tarifa-social', id: 504 },
    ],
  },
  {
    name: 'Informações', image: 'services-informacoes.png', alt: 'Informações',
    items: [
      { name: 'Portal Corporativo', route: 'https://portal-corporativo.brkambiental.com.br/', id: 506, external: true },
      { name: 'Estrutura tarifária', route: '/home-logado/servicos/estrutura-tarifaria', id: 17 },
      { name: 'Tabela de serviços', route: '/home-logado/servicos/tabela-de-servicos', id: 41 },
      { name: 'Manual de Atendimento ao Cliente', route: '/home-logado/servicos/manual-de-atendimento-ao-cliente', id: 58 },
      { name: 'Análise de Viabilidade Técnica', route: '/home-logado/servicos/viabilidade-tecnica', id: 42 },
      { name: 'Receber avisos e notícias', route: '/home-logado/perfil', id: 51 },
      { name: 'Relatório de qualidade da água', route: '/home-logado/servicos/qualidade-da-agua', id: 18 },
    ],
  },
  {
    name: 'Declarações', image: 'services-paper-pencil.png', alt: 'Papel e lápis',
    items: [
      { name: 'Validar documentos autenticados', route: '/home-logado/servicos/autenticacao-de-documentos', id: 502 },
    ],
  },
];

export const banks = [
  { name: 'Banco do Brasil', image: 'banco-do-brasil.png' },
  { name: 'Bradesco', image: 'banco-bradesco.png' },
  { name: 'Itaú', image: 'banco-itau.png' },
  { name: 'Santander', image: 'banco-santander.png' },
  { name: 'Sicoob', image: 'banco-sicoob.png' },
  { name: 'Original', image: 'banco-original.png' },
  { name: 'Inter', image: 'banco-inter.png' },
  { name: 'Sicredi', image: 'banco-sicredi.png' },
];

export const routeTitles = {
  '/home-logado': 'Página Inicial - Minha BRK',
  '/home-logado/historico-de-contas': 'Histórico de contas - Minha BRK',
  '/home-logado/historico-de-consumo': 'Histórico de consumo - Minha BRK',
  '/home-logado/servicos': 'Serviços - Minha BRK',
  '/home-logado/perfil': 'Perfil - Minha BRK',
  '/home-logado/atendimento': 'Atendimento - Minha BRK',
};
