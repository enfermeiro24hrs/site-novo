import { selectedProperty, routeTitles, escapeHtml as e } from './dashboard-data.js';
import { renderPage, chart } from './dashboard-pages.js';

let sessionData = null;
let selectedCdc = null;
let toastTimer = null;
const state = { metric: 'value' };
const dashboardApp = () => document.getElementById('dashboardApp');
const dashboardPage = () => document.getElementById('dashboardPage');
const loading = () => document.getElementById('globalLoading');

function setLoading(active) {
  const element = loading();
  if (!element) return;
  element.classList.toggle('show', active);
  element.setAttribute('aria-hidden', String(!active));
}

function showToast(message) {
  const toast = document.getElementById('dashboardToast');
  if (!toast) return;
  window.clearTimeout(toastTimer);
  toast.textContent = message;
  toast.hidden = false;
  toastTimer = window.setTimeout(() => { toast.hidden = true; }, 4000);
}

function currentProperty() {
  return selectedProperty(sessionData, selectedCdc);
}

function activeMenu(path) {
  if (path === '/home-logado') return 'home';
  if (path.startsWith('/home-logado/historico-de-contas')) return 'billing';
  if (path.startsWith('/home-logado/historico-de-consumo')) return 'consumption';
  if (path.startsWith('/home-logado/perfil')) return 'profile';
  if (path.startsWith('/home-logado/servicos')) return 'services';
  return '';
}

function renderSelection() {
  const shell = document.getElementById('dashboardShell');
  shell.hidden = true;
  let container = document.getElementById('installationFlow');
  if (!container) {
    container = document.createElement('div');
    container.id = 'installationFlow';
    dashboardApp().appendChild(container);
  }
  const properties = sessionData?.usuario?.cdcsVinculados || [];
  container.innerHTML = `<app-login class="installation-flow">
    <div class="wrapper"><div class="grid">
      <nav class="menu" aria-label="Navegação principal">
        <div class="back"><a class="link" href="/login/dados-de-login"><i class="fas fa-chevron-left"></i> Voltar</a></div>
        <a href="/home-logado" data-route aria-label="Minha BRK"><acn-icon class="logo"><img src="/assets/login-logo.svg" alt="Minha BRK"></acn-icon></a><a class="menu-spacer"></a>
      </nav>
      <div class="panel animated slideInRight"><div class="panel__content">
        <app-installation-select><div class="content animated slideInRight">
          <h1 class="content__question">Imóveis cadastrados</h1><acn-icon class="ico-arrow"><i class="fas fa-arrow-circle-down"></i></acn-icon>
          <div class="content__form"><div class="form"><p class="form-question">Selecione o imóvel que deseja acessar:</p>
            <app-installation-list><div class="form">
              <div class="content__search"><div class="installation-search"><input type="search" id="selectionSearch" placeholder="Buscar Imóvel" aria-label="Buscar Imóvel"><i class="fas fa-search"></i></div><a class="addInstallation" href="/cdc/vinculo" data-action="unavailable"><i class="fas fa-plus"></i> Cadastrar novo imóvel</a></div>
              <div class="installation-list"><div class="grid-cards">${properties.map(property => `<button type="button" class="installation-option" data-select-cdc="${e(property.cdc)}"><strong>${e(property.apelido || 'Imóvel')}</strong><span>${e(property.endereco || '')}</span><span>${e(property.complemento || property.bairro || '')}</span><span>${e(property.cidade || '')}</span><span>CDC: ${e(property.cdc)}</span></button>`).join('')}</div></div>
              <p class="notListed">Não encontrou o CDC desejado? <a href="/login/endereco-brk" data-action="unavailable">Clique aqui</a></p>
            </div></app-installation-list>
            <div class="centered-actions"><button type="button" class="primary-button" id="selectionNext" disabled>Próximo</button></div>
          </div></div>
        </div></app-installation-select>
      </div></div>
    </div></div>
  </app-login>`;
  document.title = 'Seleção de CDC - Minha BRK';
}

function renderRoute(path, animate = false) {
  if (!sessionData) return;
  if (path === '/cdc/selecao') {
    renderSelection();
    return;
  }
  const selection = document.getElementById('installationFlow');
  if (selection) selection.remove();
  const shell = document.getElementById('dashboardShell');
  shell.hidden = false;
  const menu = activeMenu(path);
  shell.querySelectorAll('[data-menu]').forEach(link => {
    const active = link.dataset.menu === menu;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  dashboardPage().innerHTML = renderPage(path, sessionData, currentProperty(), state);
  document.title = routeTitles[path] || `${dashboardPage().querySelector('h1')?.textContent.trim() || 'Minha BRK'} - Minha BRK`;
  requestAnimationFrame(() => {
    if (window.matchMedia('(max-width: 1023px)').matches) {
      document.querySelectorAll('.charts').forEach(scroller => {
        scroller.scrollLeft = scroller.scrollWidth - scroller.clientWidth;
      });
    }
  });
  if (animate) window.scrollTo({ top: 0, behavior: 'instant' });
}

async function navigate(href, showLoader = true) {
  const url = new URL(href, location.origin);
  if (url.origin !== location.origin) return;
  if (showLoader) setLoading(true);
  if (showLoader) await new Promise(resolve => window.setTimeout(resolve, 280));
  history.pushState({}, '', `${url.pathname}${url.search}`);
  renderRoute(url.pathname, true);
  if (showLoader) setLoading(false);
}

function mount(data, path = '/cdc/selecao') {
  sessionData = data;
  selectedCdc = data?.conta?.codCdc || data?.usuario?.cdcsVinculados?.[0]?.cdc || null;
  document.querySelectorAll('app-root > app-login, app-root > app-register').forEach(element => { element.hidden = true; });
  const cookieLayer = document.querySelector('[data-adopt-top-layer]');
  if (cookieLayer) cookieLayer.hidden = true;
  dashboardApp().hidden = false;
  document.body.dataset.page = 'dashboard';
  document.body.classList.add('dashboard-active');
  renderRoute(path, false);
}

export async function authenticate(login, password, next = '') {
  setLoading(true);
  try {
    const response = await fetch('/api/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ login, password }),
    });
    const data = await response.json().catch(() => null);
    if (!response.ok || !data?.sucesso) throw new Error(data?.mensagem || 'Não foi possível validar o acesso.');
    mount(data, next && next.startsWith('/home-logado') ? next : '/cdc/selecao');
    if (next && next.startsWith('/home-logado')) history.replaceState({}, '', next);
    else history.replaceState({}, '', '/cdc/selecao');
    return data;
  } finally {
    setLoading(false);
  }
}

function closeInstallation() {
  const trigger = document.getElementById('installationTrigger');
  const panel = document.getElementById('installationPanel');
  if (trigger) trigger.setAttribute('aria-expanded', 'false');
  if (panel) panel.hidden = true;
}

document.addEventListener('click', async event => {
  const routeLink = event.target.closest('a[data-route]');
  if (routeLink && sessionData) {
    event.preventDefault();
    await navigate(routeLink.getAttribute('href'));
    return;
  }

  const action = event.target.closest('[data-action="unavailable"]');
  if (action && sessionData) {
    event.preventDefault();
    showToast('Esta ação não está disponível no momento.');
    return;
  }

  const trigger = event.target.closest('#installationTrigger');
  if (trigger) {
    const panel = document.getElementById('installationPanel');
    const open = panel.hidden;
    panel.hidden = !open;
    trigger.setAttribute('aria-expanded', String(open));
    return;
  }

  const installation = event.target.closest('[data-installation]');
  if (installation) {
    selectedCdc = installation.dataset.installation;
    closeInstallation();
    renderRoute(location.pathname, false);
    return;
  }

  const selection = event.target.closest('[data-select-cdc]');
  if (selection) {
    selectedCdc = selection.dataset.selectCdc;
    document.querySelectorAll('[data-select-cdc]').forEach(card => card.classList.toggle('active', card === selection));
    const next = document.getElementById('selectionNext');
    if (next) next.disabled = false;
    return;
  }

  if (event.target.closest('#selectionNext')) {
    await navigate('/home-logado');
    return;
  }

  const metric = event.target.closest('[data-chart-metric]');
  if (metric) {
    state.metric = metric.dataset.chartMetric;
    const chartContainer = document.getElementById('consumptionChart');
    if (chartContainer) chartContainer.innerHTML = chart(sessionData, state.metric);
    document.querySelectorAll('[data-chart-metric]').forEach(button => button.classList.toggle('unselected', button.dataset.chartMetric !== state.metric));
    return;
  }

  const accordion = event.target.closest('.accordion__trigger');
  if (accordion) {
    const item = accordion.closest('.accordion');
    item.classList.toggle('active');
    accordion.setAttribute('aria-expanded', String(item.classList.contains('active')));
    return;
  }

  const filter = event.target.closest('[data-bill-filter]');
  if (filter) {
    const pending = filter.dataset.billFilter === 'pending';
    document.querySelectorAll('[data-bill-filter]').forEach(button => button.classList.toggle('active', button === filter));
    document.getElementById('paidBills').hidden = pending;
    document.getElementById('pendingBills').hidden = !pending;
    return;
  }

  if (event.target.closest('#expandBills')) {
    document.querySelectorAll('.timeline-more').forEach(item => item.classList.toggle('active'));
    const expanded = document.querySelector('.timeline-more.active');
    event.target.closest('#expandBills').innerHTML = `${expanded ? 'Ver menos contas' : 'Ver mais contas'} <i class="fas fa-angle-down"></i>`;
    return;
  }

  const day = event.target.closest('[data-day]');
  if (day) {
    document.querySelectorAll('[data-day]').forEach(button => {
      const selected = button === day;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    document.getElementById('dueDateSubmit').disabled = false;
    return;
  }

  const faq = event.target.closest('[data-faq]');
  if (faq) {
    const answer = document.getElementById('faqAnswer');
    answer.innerHTML = `<h2 class="info-card__title">Perguntas frequentes: ${faq.dataset.faq}</h2><p>Encontre orientações sobre ${faq.dataset.faq.toLocaleLowerCase('pt-BR')} e, se precisar, utilize os canais BRK abaixo.</p>`;
    answer.hidden = false;
    return;
  }

  const problem = event.target.closest('[data-problem]');
  if (problem) {
    document.querySelectorAll('[data-problem]').forEach(button => {
      const selected = button === problem;
      button.classList.toggle('active', selected);
      button.setAttribute('aria-pressed', String(selected));
    });
    return;
  }

  if (event.target.closest('#dueDateSubmit') || event.target.closest('#cutSubmit')) {
    showToast('Nenhuma solicitação foi enviada.');
    return;
  }

  if (event.target.closest('#dashboardLogout')) {
    event.preventDefault();
    sessionData = null;
    selectedCdc = null;
    location.assign('/login');
    return;
  }

  if (!event.target.closest('app-installation-dropdown')) closeInstallation();
});

document.addEventListener('input', event => {
  if (event.target.id === 'installationSearch') {
    const query = event.target.value.toLocaleLowerCase('pt-BR');
    document.querySelectorAll('#installationOptions [data-installation]').forEach(option => {
      option.hidden = !option.textContent.toLocaleLowerCase('pt-BR').includes(query);
    });
  }
  if (event.target.id === 'selectionSearch') {
    const query = event.target.value.toLocaleLowerCase('pt-BR');
    document.querySelectorAll('[data-select-cdc]').forEach(option => {
      option.hidden = !option.textContent.toLocaleLowerCase('pt-BR').includes(query);
    });
  }
  if (event.target.id === 'faqSearch') {
    const query = event.target.value.toLocaleLowerCase('pt-BR');
    document.querySelectorAll('[data-faq]').forEach(button => {
      button.hidden = !button.dataset.faq.toLocaleLowerCase('pt-BR').includes(query);
    });
  }
});

document.addEventListener('change', () => {
  const terms = document.getElementById('cutTerms');
  const captcha = document.getElementById('cutCaptcha');
  const submit = document.getElementById('cutSubmit');
  if (terms && captcha && submit) submit.disabled = !(terms.checked && captcha.checked);
});

document.addEventListener('submit', event => {
  if (event.target.id === 'emailBillForm') {
    event.preventDefault();
    if (!event.target.querySelector('input[type="email"]').checkValidity()) return;
    showToast('Nenhuma alteração foi enviada.');
  }
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeInstallation();
});
window.addEventListener('popstate', () => {
  if (sessionData) renderRoute(location.pathname, true);
});
window.matchMedia('(max-width: 1023px)').addEventListener('change', () => {
  if (sessionData) renderRoute(location.pathname, false);
});

if (document.body.dataset.page === 'dashboard' && !sessionData) {
  const next = `${location.pathname}${location.search}`;
  location.replace(`/login/dados-de-login?next=${encodeURIComponent(next)}`);
}
