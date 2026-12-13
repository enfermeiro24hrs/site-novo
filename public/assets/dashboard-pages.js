import {
  asset, escapeHtml as e, currency, number, formatDate, formatDocument, formatPhone, firstName,
  selectedProperty, propertyName, propertyAddress, consumptionRows, latestConsumption,
  paidBills, latestBill, monthAbbreviations, monthIndex, serviceIsActive, serviceIsNew,
  relevantServices, serviceCategories, banks,
} from './dashboard-data.js';

const icon = name => `<i class="fas ${name}" aria-hidden="true"></i>`;
const back = (route = '/home-logado/servicos') => `<a class="back-link" href="${route}" data-route>${icon('fa-chevron-left')} Voltar</a>`;

function installationHeader(data, property) {
  const properties = data?.usuario?.cdcsVinculados || [];
  const options = properties.map(item => `<button type="button" class="installation-option${String(item.cdc) === String(property.cdc) ? ' active' : ''}" data-installation="${e(item.cdc)}">
    <strong>${e(propertyName(item))}</strong>
    <span>${e(propertyAddress(item))}</span><span>${e(item.complemento || item.bairro || '')}</span><span>CDC: ${e(item.cdc)}</span>
  </button>`).join('');
  return `<div class="dashboard-header">
    <app-installation-dropdown>
      <div class="select__wrapper installation-select">
        <button type="button" class="installation-trigger" id="installationTrigger" aria-expanded="false" aria-controls="installationPanel">
          <span class="installation__address"><strong>Imóvel:</strong> ${e(propertyName(property))}</span>
          <span class="installation__icon">${icon('fa-map-marker-alt')}</span>
        </button>
        <div class="installation-panel" id="installationPanel" hidden>
          <div class="installation-search"><input type="search" id="installationSearch" placeholder="Buscar Imóvel" aria-label="Buscar Imóvel">${icon('fa-search')}</div>
          <div class="installation-options" id="installationOptions">${options}</div>
        </div>
      </div>
    </app-installation-dropdown>
    <div class="header__bg" aria-hidden="true"></div>
  </div>`;
}

function relevantCards(data) {
  const mobile = window.matchMedia('(max-width: 1023px)').matches;
  const services = mobile ? relevantServices.filter(service => service.name === 'Histórico de consumo') : relevantServices;
  return `<app-services-relevant class="services-relevant">
    <h2 class="section-title">Serviços para você</h2>
    <div class="services-grid">${services.map(service => serviceCard(service, data)).join('')}</div>
    <div class="services-footer"><a class="secondary-button" href="/home-logado/servicos" data-route>Ver todos os serviços</a></div>
  </app-services-relevant>`;
}

function serviceCard(service, data, catalog = false) {
  const active = service.id === null || serviceIsActive(data, service.id);
  const classes = `service-card${catalog ? ' catalog-card' : ''}${active ? '' : ' disabled'}${serviceIsNew(data, service.id) ? ' new-service' : ''}`;
  const content = `<span class="service-card__main">${service.icon ? `<img src="${asset(service.icon)}" alt="" width="32" height="32">` : ''}<span>${e(service.name)}</span></span>${icon('fa-chevron-right')}`;
  if (!active) return `<div class="${classes}" aria-disabled="true">${content}</div>`;
  if (service.external) return `<a class="${classes}" href="${service.route}" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">${content}</a>`;
  return `<a class="${classes}" href="${service.route}" data-route>${content}</a>`;
}

function chart(data, metric = 'value') {
  const rows = consumptionRows(data);
  const values = rows.map(row => Number(metric === 'volume' ? row.consumo : row.valor) || 0);
  const maximum = Math.max(...values, 1);
  const width = 900;
  const baseline = 190;
  const usableHeight = 145;
  const slot = width / Math.max(rows.length, 1);
  const bars = rows.map((row, index) => {
    const value = values[index];
    if (value <= 0) return '';
    const height = Math.max(3, (value / maximum) * usableHeight);
    const x = index * slot + (slot - 36) / 2;
    const y = baseline - height;
    const month = monthAbbreviations[monthIndex(row.competenciaMes)] || '—';
    const label = metric === 'volume' ? `${number(value)} m³` : currency(value);
    return `<g><rect class="chart-bar" x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="36" height="${height.toFixed(2)}" rx="3" data-chart-index="${index}"><title>${month}: ${label}</title></rect><text class="chart-value" x="${(x + 18).toFixed(2)}" y="${(y - 6).toFixed(2)}" text-anchor="middle">${label}</text><text class="chart-label" x="${(x + 18).toFixed(2)}" y="211" text-anchor="middle">${month}</text></g>`;
  }).join('');
  return `<div class="charts"><svg class="ngx-charts" viewBox="0 0 900 220" role="img" aria-label="Histórico de consumo dos últimos doze meses">${bars}</svg></div>`;
}

function consumptionHistory(data, metric = 'value') {
  const latest = latestConsumption(data);
  return `<app-consumption-history class="consumption-history">
    <div class="graphics-wrapper">
      <h2 class="graphics-header">Consumo</h2>
      <div id="consumptionChart">${chart(data, metric)}</div>
      <div class="metric-buttons">
        <button type="button" class="metric-card${metric === 'value' ? '' : ' unselected'}" data-chart-metric="value"><strong>Valor</strong><span>${currency(latest.valor)}</span></button>
        <button type="button" class="metric-card${metric === 'volume' ? ' unselected' : ''}" data-chart-metric="volume"><strong>Volume</strong><span>${number(latest.consumo)} m³</span></button>
      </div>
      <div class="consumption-details"><a class="text-link" href="/home-logado/historico-de-consumo" data-route>Ver mais sobre consumo ${icon('fa-chevron-right')}</a></div>
    </div>
  </app-consumption-history>`;
}

function variation(data, kind = 'porcentagem') {
  const latest = latestConsumption(data);
  const variation = latest.variacaoConsumo || {};
  const raw = Number(variation[kind] || 0);
  const lower = raw <= 0;
  const absolute = Math.abs(raw);
  const value = kind === 'porcentagem' ? `${number(absolute, 2)}%` : kind === 'valor' ? currency(absolute) : `${number(absolute)} m³`;
  return { raw, lower, text: `${value} ${lower ? 'menor' : 'maior'}` };
}

function home(data, property, state) {
  const bill = latestBill(data);
  const difference = variation(data);
  return `<app-dashboard-home class="dashboard-home">${installationHeader(data, property)}
    <div class="home-content dashboard-content">
      <app-billing-cards class="cards"><div class="carousel"><acn-card class="billing-welcome">
        <span class="card__title">Olá, ${e(firstName(data.usuario?.nome))}</span>
        <p>Seja bem-vindo. Você ainda não possui histórico de contas.</p>
        <div class="link"><a class="text-link" href="/home-logado/servicos" data-route>Lista de serviços ${icon('fa-chevron-right')}</a></div>
      </acn-card></div></app-billing-cards>
      <div class="status-grid">
        <app-billing-status><div class="status-card">
          <span class="status-card__badge">${bill.idFatura ? `${e(String(bill.competenciaMes || '').toLocaleUpperCase('pt-BR'))}: Pago` : 'Nenhuma fatura pendente'}</span>
          <span class="status-card__caption">Valor total pago</span>
          <strong class="status-card__value">${currency(bill.valorPago ?? bill.valor)}</strong>
          <span class="status-card__received">Recebido em${bill.dataPagamento ? `<br>${formatDate(bill.dataPagamento)}` : ' —'}</span>
          <a class="primary-button full-button" href="/home-logado/historico-de-contas" data-route>Acessar conta</a>
        </div></app-billing-status>
        <div class="status-border"></div>
        <app-consumption-status><div class="consumption-ticket">
          <span>Este mês, sua conta foi</span><strong class="consumption-ticket__value">${e(difference.text)}</strong>
          <span class="consumption-ticket__caption">em relação ao mês anterior</span>
          <a class="text-link" href="/home-logado/historico-de-consumo" data-route>Entenda seu consumo ${icon('fa-chevron-right')}</a>
        </div></app-consumption-status>
      </div>
      ${consumptionHistory(data, state.metric)}
      ${relevantCards(data)}
    </div>
  </app-dashboard-home>`;
}

function billItem(bill, hidden = false) {
  return `<div class="timeline-item${hidden ? ' timeline-more' : ''}" data-bill-item>
    <div><small>Venc.</small><strong>${formatDate(bill.dataVencimento)}</strong></div>
    <div><small>${e(bill.competenciaMes || bill.periodo)}</small><strong>Pago em ${formatDate(bill.dataPagamento)}</strong></div>
    <div><small>Valor</small><strong>${currency(bill.valorPago ?? bill.valor)}</strong></div>
    <a class="text-link" href="/home-logado/historico-de-contas/segunda-via-de-conta?fatura=${e(bill.idFatura)}" data-route>Ver</a>
  </div>`;
}

function accounts(data, property, state) {
  const bills = paidBills(data);
  const selectedId = new URLSearchParams(location.search).get('fatura');
  const selected = bills.find(bill => String(bill.idFatura) === String(selectedId));
  return `<app-billing-home>${installationHeader(data, property)}
    <div class="dashboard-content">
      <h1 class="dashboard-title">Minhas contas</h1>
      ${selected ? `<section class="info-card"><h2 class="info-card__title">Segunda via de conta</h2><div class="detail-row"><span>Competência</span><strong>${e(selected.competenciaMes)}</strong></div><div class="detail-row"><span>Vencimento</span><strong>${formatDate(selected.dataVencimento)}</strong></div><div class="detail-row"><span>Valor</span><strong>${currency(selected.valor)}</strong></div><div class="centered-actions"><button class="secondary-button" type="button" data-action="unavailable">Opções de pagamento</button></div></section>` : ''}
      <div class="filter-container"><div class="filter-toggle" role="group" aria-label="Filtrar contas"><button type="button" class="active" data-bill-filter="all">Todas <span>${bills.length}</span></button><button type="button" data-bill-filter="pending">Pendentes <span>0</span></button></div></div>
      <app-billing-timeline><div class="timeline" id="billTimeline">
        <h2 class="section-title">Contas pagas</h2>
        <div id="paidBills">${bills.map((bill, index) => billItem(bill, index > 0)).join('')}</div>
        <div id="pendingBills" class="empty-state" hidden><h2 class="dashboard-subtitle">Tudo certo por aqui!</h2><p>Você não possui contas pendentes.</p></div>
        ${bills.length > 1 ? `<div class="centered-actions"><button type="button" class="text-link" id="expandBills">Ver mais contas ${icon('fa-angle-down')}</button></div>` : ''}
      </div></app-billing-timeline>
      ${consumptionHistory(data, state.metric)}
    </div>
  </app-billing-home>`;
}

function consumption(data, property, state) {
  const latest = latestConsumption(data);
  const percent = variation(data, 'porcentagem');
  const money = variation(data, 'valor');
  const volume = variation(data, 'volume');
  return `<app-consumption>${installationHeader(data, property)}
    <div class="dashboard-content">
      <div class="info-card" style="margin-top:32px"><h1 class="info-card__title">Sua conta foi ${e(percent.text)}</h1><p>Na comparação com o mês anterior. Diferença de ${currency(money.raw)} e ${number(volume.raw)} m³.</p></div>
      ${consumptionHistory(data, state.metric)}
      <app-duplicate-detail><section class="info-card detail-grid">
        <div><h2 class="info-card__title">Dados de medição</h2><div class="detail-row"><span>Competência</span><strong>${e(latest.competenciaMes)} ${e(latest.competenciaAno)}</strong></div><div class="detail-row"><span>Leitura atual</span><strong>${e(latest.leituraAtual)}</strong></div><div class="detail-row"><span>Consumo medido</span><strong>${number(latest.consumo)} m³</strong></div><div class="detail-row"><span>Consumo faturado</span><strong>${number(latest.consumo)} m³</strong></div></div>
        <div class="vLine"></div>
        <div><h2 class="info-card__title">Dados de cobrança</h2><div class="detail-row"><span>FORNEC AGUA-RES</span><strong>${currency(latest.valor)}</strong></div><div class="detail-row"><span>Valor da conta</span><strong>${currency(latest.valor)}</strong></div><p class="dashboard-copy">O valor da conta é composto pelo consumo do mês e pelas demais tarifas do serviço.</p></div>
      </section></app-duplicate-detail>
      <section class="dashboard-section"><h2 class="section-title">Aumento da conta?</h2>
        ${accordion('Férias escolares', 'consumo-ferias.png', '<p>Brincadeiras de verão, visitas em casa e mais pessoas tomando banho podem aumentar o consumo. Oriente crianças, prefira banhos curtos e evite desperdício ao escovar os dentes e lavar louça.</p>')}
        ${accordion('Hidrômetro novo', 'consumo-hidrometro.png', '<p>Equipamentos antigos podem apresentar falhas de leitura. Após a substituição, a medição passa a refletir melhor o consumo real do imóvel.</p>')}
        ${accordion('Vazamentos', 'consumo-vazamento.png', '<p>Desligue as torneiras e observe o hidrômetro. Verifique vasos sanitários, goteiras, umidade e bolhas nas paredes.</p>')}
      </section>
      ${relevantCards(data)}
    </div>
  </app-consumption>`;
}

function accordion(title, image, content, open = false) {
  return `<div class="accordion${open ? ' active' : ''}"><button type="button" class="accordion__trigger" aria-expanded="${open}">${image ? `<img src="${asset(image)}" alt="${e(title)}">` : ''}<strong>${e(title)}</strong>${icon('fa-angle-down')}</button><div class="accordion__content">${content}</div></div>`;
}

function services(data, property) {
  return `<app-services-home>${installationHeader(data, property)}
    <div class="dashboard-content"><h1 class="dashboard-title">Serviços para você</h1><div class="centered-actions" style="margin-top:0">${icon('fa-arrow-circle-down')}</div>
      ${serviceCategories.map(category => `<section class="catalog-category"><img src="${asset(category.image)}" alt="${e(category.alt)}"><h2 class="section-title">${e(category.name)}</h2><div class="catalog-cards">${category.items.map(item => serviceCard(item, data, true)).join('')}</div></section>`).join('')}
    </div>
  </app-services-home>`;
}

function profile(data, property) {
  const user = data.usuario || {};
  return `<app-account>${installationHeader(data, property)}
    <div class="dashboard-content"><img class="profile-avatar" src="${asset('profile-avatar.png')}" alt="Avatar"><h1 class="dashboard-title">Perfil</h1>
      <section class="info-card"><h2 class="info-card__title">Meus dados</h2><form class="profile-form" onsubmit="return false">
        <label class="form-field"><span>NOME</span><input value="${e(user.nome)}" disabled readonly></label>
        <label class="form-field"><span>CPF/CNPJ</span><input value="${formatDocument(user.cpfCnpj)}" disabled readonly></label>
        <label class="form-field"><span>CELULAR</span><input value="${formatPhone(user.telMovel)}" disabled readonly></label>
        <label class="form-field"><span>E-MAIL DE ACESSO</span><input type="email" value="${e(user.email)}" disabled readonly></label>
        <label class="form-field"><span>SENHA DE ACESSO</span><input type="password" value="••••••••••" disabled readonly></label>
      </form></section>
      <section class="dashboard-section"><h2 class="section-title">Meus imóveis</h2><div class="installation-options">${(user.cdcsVinculados || []).map(item => `<div class="installation-option active"><strong>${e(propertyName(item))}</strong><span>${e(propertyAddress(item))}</span><span>${e(item.cidade || '')}</span><span>CDC: ${e(item.cdc)}</span></div>`).join('')}</div><div class="centered-actions"><a class="text-link" href="/home-logado/perfil/cdc/gerenciamento" data-route>Gerenciar CDC's vinculados ${icon('fa-chevron-right')}</a></div></section>
    </div>
  </app-account>`;
}

function attendance(data, property) {
  const faqs = [
    ['Água', 'agua.png'], ['Esgoto', 'esgoto.png'], ['Conta', 'conta.png'],
    ['Sua casa', 'sua-casa.png'], ['Cadastro', 'cadastro.png'], ['Contato', 'contato.png'],
  ];
  return `<app-attendance>${installationHeader(data, property)}<div class="dashboard-content">
    <h1 class="dashboard-title">Atendimento</h1>
    <label class="form-field form-field--full"><span>INFORME A SUA DÚVIDA</span><input type="search" id="faqSearch" placeholder="Buscar"></label>
    <section class="dashboard-section"><h2 class="section-title">Serviços mais procurados</h2><div class="services-grid">${relevantServices.slice(0, 3).map(service => serviceCard(service, data)).join('')}</div></section>
    <section class="dashboard-section"><h2 class="section-title">Perguntas frequentes</h2><div class="faq-grid">${faqs.map(([name, image]) => `<button type="button" class="faq-category" data-faq="${e(name)}"><img src="/assets/dashboard/brk/${image}" alt="${e(name)}"><span>${e(name)}</span></button>`).join('')}</div><div class="info-card" id="faqAnswer" hidden></div></section>
    <section class="dashboard-section"><h2 class="dashboard-title--large">Canais BRK</h2><p class="dashboard-subtitle">Não encontrou o que precisa?</p>
      ${channel('attendance-whats.png', 'WhatsApp', 'Atendimento automatizado e orientações para os serviços.', 'Abrir canal')}
      ${channel('attendance-chat.png', 'Chat', 'Converse com a nossa equipe pelos canais de atendimento.', 'Iniciar chat')}
      ${channel('attendance-telefone.png', 'Telefone', 'Atendimento: 0800 644 0195 · Ouvidoria: 0800 771 0012 · Deficiência auditiva: 0800 771 0003', 'Ver telefones')}
      ${channel('attendance-email.png', 'E-mail', 'Envie sua dúvida pelos canais de atendimento. A equipe responderá dentro do prazo informado.', 'Enviar E-mail')}
      ${channel('attendance-lojas.png', 'Lojas e agências', 'Consulte as opções de atendimento presencial e os serviços disponíveis antes de agendar.', 'Agendar atendimento presencial', '/home-logado/servicos/agendamento-presencial')}
    </section>
  </div></app-attendance>`;
}

function channel(image, title, text, action, route = '') {
  return `<div class="channel-card"><img src="${asset(image)}" alt="${e(title)}"><div class="channel-card__content"><h3 class="info-card__title">${e(title)}</h3><p>${e(text)}</p></div><a class="text-link" href="${route || '#'}" ${route ? 'data-route' : 'data-action="unavailable"'}>${e(action)}</a></div>`;
}

function requests(data, property) {
  return `<app-my-requests>${installationHeader(data, property)}<div class="dashboard-content" style="max-width:760px;margin:0 auto"><h1 class="dashboard-title--large dashboard-title">Minhas Solicitações</h1><div class="info-card" style="margin-top:80px"><p>Acompanhe as solicitações realizadas nos últimos 12 meses. Para outras informações, acesse os <a href="/home-logado/atendimento" data-route>canais de atendimento</a>.</p></div></div></app-my-requests>`;
}

function directDebit(data, property) {
  return `<app-automatic-debit>${back()}<div class="dashboard-content"><h1 class="dashboard-title">Débito automático</h1><img class="centered-illustration" src="${asset('debito-automatico.png')}" alt="Débito automático"><div class="dashboard-copy"><p>Fácil, seguro e gratuito. Para aderir, é necessário ser titular da fatura e da conta bancária. O pagamento passa a ser automático a partir da fatura seguinte.</p></div><section class="dashboard-section"><h2 class="section-title">Selecione o seu banco</h2><div class="bank-grid">${banks.map(bank => `<button type="button" class="bank-card" data-action="unavailable" aria-label="${e(bank.name)}"><img src="${asset(bank.image)}" alt="${e(bank.name)}"></button>`).join('')}</div><p class="dashboard-copy" style="margin-top:24px">Não vejo meu banco na lista? Procure os <a href="/home-logado/atendimento" data-route>canais de atendimento</a>.</p></section></div></app-automatic-debit>`;
}

function dueDate(data, property) {
  const bill = latestBill(data);
  return `<app-change-expiring-date>${installationHeader(data, property)}<div class="dashboard-content">${back()}<h1 class="dashboard-title">Alterar data de vencimento</h1><p class="dashboard-copy">Escolha um novo dia para o vencimento da sua fatura.${bill.dataVencimento ? ` O vencimento atual é ${formatDate(bill.dataVencimento)}.` : ''}</p><div class="day-options">${[6, 10, 14, 18, 22].map(day => `<button type="button" class="day-option" data-day="${day}" aria-pressed="false">${day}</button>`).join('')}</div><div class="centered-actions"><button type="button" class="primary-button" id="dueDateSubmit" disabled>Solicitar alteração</button></div></div></app-change-expiring-date>`;
}

function ownership(data, property) {
  return `<app-ownership>${back()}<div class="dashboard-content"><h1 class="dashboard-title">Troca de titularidade</h1><img class="centered-illustration" src="${asset('troca-titularidade.png')}" alt="Troca de titularidade"><div class="dashboard-copy"><p>Se você comprou ou alugou um imóvel, solicite a troca de titularidade. Os documentos devem estar digitalizados para concluir a solicitação. A alteração reflete na fatura seguinte.</p></div>${accordion('Pessoa física', '', '<p>Apresente RG com CPF ou CNH.</p>')}${accordion('Pessoa jurídica', '', '<p>Apresente contrato social com firma reconhecida e cartão CNPJ.</p>')}<div class="centered-actions"><button type="button" class="primary-button" data-action="unavailable">Iniciar solicitação</button></div></div></app-ownership>`;
}

function religa(data, property) {
  return `<app-religa>${back()}<div class="dashboard-content" style="max-width:745px;margin:0 auto;text-align:center"><h1 class="dashboard-title">Religa</h1><img class="centered-illustration" src="${asset('religa-info.png')}" alt="Informação"><h2 class="dashboard-subtitle">Sua ligação está ativa</h2><div class="dashboard-copy"><p>Não foi identificado problema de abastecimento. Verifique as instalações internas e, em caso de dúvidas, procure os <a href="/home-logado/atendimento" data-route>canais de atendimento</a>.</p></div></div></app-religa>`;
}

function notifyProblem(data, property) {
  return `<app-notify-problem>${back()}<div class="dashboard-content"><h1 class="dashboard-title">Notificar vazamento de água e esgoto</h1><img class="centered-illustration" src="${asset('notificar-vazamento.png')}" alt="Torneira pingando"><div class="dashboard-copy"><p>Informe vazamentos em vias públicas ou no hidrômetro e entupimentos em vias públicas ou com retorno no imóvel. Emergências devem ser tratadas pelos canais prioritários. Para vazamentos internos, procure um técnico habilitado.</p></div><div class="centered-actions">${[['Vazamento de água', 'problema-vazamento.png'], ['Entupimento de esgoto', 'problema-esgoto.png']].map(([name, image]) => `<button type="button" class="faq-category" data-problem="${e(name)}" aria-pressed="false"><img src="${asset(image)}" alt=""><span>${e(name)}</span></button>`).join('')}</div></div></app-notify-problem>`;
}

function cutRequest(data, property) {
  return `<app-cut-request>${back()}<div class="dashboard-content"><h1 class="dashboard-title">Corte de ligação</h1><img class="centered-illustration" src="${asset('corte-a-pedido.png')}" alt="Corte a pedido"><div class="dashboard-copy"><p>Solicite a interrupção do abastecimento sem remoção do hidrômetro. Prazo e taxa serão informados durante o fluxo. Após a execução, será realizada a última leitura e emitida a conta final.</p><p>A remoção do hidrômetro exige atendimento em loja física. Se houver morador no imóvel, avalie a troca de titularidade.</p></div><div class="info-card" style="margin-top:24px"><label><input type="checkbox" id="cutTerms"> Declaro que li e estou de acordo com as condições.</label><label style="display:block;margin-top:16px"><input type="checkbox" id="cutCaptcha"> Não sou um robô</label></div><div class="centered-actions"><button type="button" class="primary-button" id="cutSubmit" disabled>Iniciar solicitação</button></div></div></app-cut-request>`;
}

function selfReading(data, property) {
  const steps = [
    ['autoleitura-calendar.png', '1. Verifique a data', 'Consulte na fatura a data da próxima leitura.'],
    ['autoleitura-lapis.png', '2. Fotografe o medidor', 'Fotografe os números da leitura e, se possível, a identificação do medidor.'],
    ['autoleitura-phone.png', '3. Envie as informações', 'Envie a foto até dois dias antes da leitura, com cidade, código do cliente, identificação, documento, telefone e data da foto.'],
  ];
  return `<app-self-reading>${back()}<div class="dashboard-content"><h1 class="dashboard-title--large dashboard-title">Autoleitura</h1><p class="dashboard-copy">A autoleitura evita o faturamento pela média quando a leitura convencional não for possível.</p><h2 class="dashboard-subtitle">Como funciona?</h2><img class="centered-illustration" src="${asset('autoleitura-painel.png')}" alt="Painel">${steps.map(([image, title, text]) => `<section class="info-card" style="margin-top:16px"><img src="${asset(image)}" alt="" style="width:72px;float:left;margin-right:24px"><h2 class="info-card__title">${e(title)}</h2><p>${e(text)}</p></section>`).join('')}<div class="centered-actions"><button type="button" class="text-link" data-action="unavailable">Enviar autoleitura por e-mail</button></div></div></app-self-reading>`;
}

function emailBill(data, property) {
  const user = data.usuario || {};
  return `<app-email-bill><div class="dashboard-content"><h1 class="dashboard-title">Cadastro de conta por e-mail</h1><img class="centered-illustration" src="${asset('conta-email.png')}" alt="Pessoa usando computador"><h2 class="dashboard-subtitle">Você já cadastrou o seu e-mail para o recebimento de conta.</h2><p class="dashboard-copy">Este é o e-mail registrado para receber a sua conta digital. Caso deseje, você tem a opção de atualizá-lo.</p><form class="profile-form" style="max-width:520px;margin:32px auto" id="emailBillForm"><label class="form-field form-field--full"><span>E-MAIL</span><input type="email" id="emailBillInput" value="${e(user.email)}" required></label><label class="form-field--full"><input type="checkbox" id="cancelEmailBill"> Desejo descadastrar meu e-mail e receber o formato impresso em meu endereço</label><div class="form-actions"><button type="submit" class="primary-button">Confirmar alteração</button></div></form></div></app-email-bill>`;
}

function scheduling(data, property) {
  return `<app-scheduling>${back()}<div class="dashboard-content" style="max-width:720px;margin:0 auto"><h1 class="dashboard-title">Agendar atendimento presencial</h1><div class="dashboard-copy"><p>Vários serviços podem ser realizados online:</p><ol><li>Consultar débitos, emitir a segunda via, pagar e parcelar.</li><li>Fazer troca de titularidade.</li><li>Solicitar religação.</li><li>Acompanhar uma solicitação.</li><li>Informar vazamento de água.</li><li>Alterar a data de vencimento.</li></ol><p>Antes de agendar, verifique a disponibilidade do serviço na Minha BRK. No agendamento, escolha o serviço, confira os documentos e preencha o formulário.</p><p>O agendamento é realizado por empresa parceira e exige coleta de dados. Chegue com 15 minutos de antecedência e apresente o protocolo.</p></div><div class="centered-actions"><a class="text-link" href="https://atend.workfacilit.com/app/prod/agenda/?e=brk" target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer">Agendar atendimento presencial ${icon('fa-chevron-right')}</a></div></div></app-scheduling>`;
}

function socialRate(data, property) {
  return `<app-social-rate>${back()}<div class="dashboard-content"><h1 class="dashboard-title">Tarifa Social</h1><img class="centered-illustration" src="${asset('tarifa-social.png')}" alt="Tarifa Social"><p class="dashboard-copy">O benefício oferece desconto ou isenção na fatura de água para famílias de baixa renda.</p><section class="info-card" style="margin-top:24px"><h2 class="info-card__title">Critérios de elegibilidade</h2><p>${icon('fa-check-circle')} Renda familiar mensal dentro do limite informado.</p><p>${icon('fa-check-circle')} Imóvel na categoria residencial.</p><p>${icon('fa-check-circle')} Padrão e área construída dentro dos critérios apresentados.</p></section>${accordion('Documento pessoal', '', '<p>RG com CPF ou CNH.</p>')}${accordion('Comprovantes de renda', '', '<p>Contracheque, carteira de trabalho ou declaração de percepção de renda.</p>')}<p class="dashboard-copy" style="margin-top:24px">Digitalize os documentos. Em caso de dúvidas, procure os <a href="/home-logado/atendimento" data-route>canais de atendimento</a>.</p><div class="centered-actions"><button type="button" class="primary-button" data-action="unavailable">Iniciar solicitação</button></div></div></app-social-rate>`;
}

function informationPage(kind) {
  const pages = {
    'rate-structure': ['Estrutura tarifária', 'A cobrança varia conforme o serviço e o consumo. Cada município pode possuir estrutura própria definida em contrato; consulte a tarifa da cidade correta.', 'Estrutura Tarifária'],
    'service-table': ['Tabela de Serviços', 'O documento reúne os serviços e respectivos valores praticados na região.', 'Tabela de Serviços - 2026'],
    'service-manual': ['Manual de Atendimento ao Cliente', 'Consulte o manual, os canais de atendimento e as orientações destinadas a melhorar a experiência do cliente.', 'Manual de Atendimento ao Cliente'],
    'water-quality': ['Relatório de Qualidade da água', 'O relatório é uma iniciativa de transparência e cidadania. O controle laboratorial acompanha a qualidade desde os mananciais até a distribuição, conforme as regras de potabilidade do Ministério da Saúde.', 'Relatório anual de qualidade da água'],
  };
  const [title, copy, link] = pages[kind];
  const definitions = kind === 'service-table' ? `<section class="info-card" style="margin-top:24px"><h2 class="info-card__title">Abreviaturas/Definições</h2><p><strong>PCL:</strong> padrão convencional de ligação, sem proteção, com cavalete e hidrômetro no passeio.</p><p><strong>PCP:</strong> padrão com caixa metálica de proteção para cavalete e hidrômetro, instalável em mureta ou muro.</p><p><strong>Medição Individualizada:</strong> ligação de água para apartamentos.</p></section>` : '';
  return `<app-information>${back()}<div class="dashboard-content"><h1 class="dashboard-title">${e(title)}</h1><p class="dashboard-copy">${e(copy)}</p><button type="button" class="document-link" data-action="unavailable">${e(link)}</button>${definitions}</div></app-information>`;
}

function cdcManagement(data, property) {
  const properties = data.usuario?.cdcsVinculados || [];
  return `<app-cdc-management>${back('/home-logado/perfil')}<div class="dashboard-content"><img class="profile-avatar" src="${asset('profile-avatar.png')}" alt="Avatar"><h1 class="dashboard-title">Vincular CDC</h1><p class="dashboard-subtitle">Ative os imóveis que deseja vincular à sua conta.</p><div class="installation-options">${properties.map(item => `<div class="installation-option active"><strong>${e(propertyName(item))}</strong><span>${e(propertyAddress(item))}</span><span>${e(item.cidade || '')}</span><span>CDC: ${e(item.cdc)}</span><label style="display:block;margin-top:16px"><input type="checkbox" checked disabled> Vinculado</label></div>`).join('')}</div><div class="centered-actions"><button type="button" class="primary-button" data-action="unavailable">Salvar</button></div><p class="dashboard-copy" style="margin-top:24px">Se encontrar dados incorretos, procure a <a href="/home-logado/atendimento" data-route>central de atendimento</a>.</p></div></app-cdc-management>`;
}

function bootstrap() {
  return `<div class="loading-bootstrap" role="status" aria-label="Aguarde um momento"><svg class="spinner" viewBox="25 25 50 50" aria-hidden="true"><circle class="path" cx="50" cy="50" r="20" fill="none" stroke-width="2" stroke-miterlimit="10"></circle></svg><span>Aguarde um momento</span></div>`;
}

export function renderPage(path, data, property, state) {
  if (path === '/home-logado') return home(data, property, state);
  if (path.startsWith('/home-logado/historico-de-contas')) return accounts(data, property, state);
  if (path === '/home-logado/historico-de-consumo') return consumption(data, property, state);
  if (path === '/home-logado/servicos') return services(data, property);
  if (path === '/home-logado/perfil') return profile(data, property);
  if (path === '/home-logado/atendimento') return attendance(data, property);
  if (path === '/home-logado/servicos/minhas-solicitacoes') return requests(data, property);
  if (path === '/home-logado/servicos/debito-automatico') return directDebit(data, property);
  if (path === '/home-logado/servicos/alterar-data-vencimento') return dueDate(data, property);
  if (path === '/home-logado/servicos/troca-de-titularidade') return ownership(data, property);
  if (path === '/home-logado/servicos/religa-auto') return religa(data, property);
  if (path === '/home-logado/servicos/notificar-problema-automated') return notifyProblem(data, property);
  if (path === '/home-logado/servicos/corte-a-pedido') return cutRequest(data, property);
  if (path === '/home-logado/servicos/autoleitura') return selfReading(data, property);
  if (path === '/home-logado/conta-por-email') return emailBill(data, property);
  if (path === '/home-logado/servicos/agendamento-presencial') return scheduling(data, property);
  if (path === '/home-logado/servicos/tarifa-social') return socialRate(data, property);
  if (path === '/home-logado/servicos/estrutura-tarifaria') return informationPage('rate-structure');
  if (path === '/home-logado/servicos/tabela-de-servicos') return informationPage('service-table');
  if (path === '/home-logado/servicos/manual-de-atendimento-ao-cliente') return informationPage('service-manual');
  if (path === '/home-logado/servicos/qualidade-da-agua') return informationPage('water-quality');
  if (path === '/home-logado/perfil/cdc/gerenciamento') return cdcManagement(data, property);
  if (['/home-logado/servicos/simulador-tarifa', '/home-logado/servicos/viabilidade-tecnica', '/home-logado/servicos/autenticacao-de-documentos'].includes(path)) return bootstrap();
  return `<div class="empty-state"><h1 class="dashboard-title">Página não encontrada</h1><a class="text-link" href="/home-logado" data-route>Voltar ao início</a></div>`;
}

export { chart };
