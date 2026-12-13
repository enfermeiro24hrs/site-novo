'use strict';

const onlyDigits = value => String(value || '').replace(/\D+/g, '');

function setViewportUnit() {
  document.documentElement.style.setProperty('--vh', `${window.innerHeight * 0.01}px`);
}

setViewportUnit();
window.addEventListener('resize', setViewportUnit);

function checkReferenceBackground() {
  const desktop = window.matchMedia('(min-width: 1024px)').matches;
  const probe = new Image();
  probe.onload = () => document.documentElement.classList.remove('reference-background-unavailable');
  probe.onerror = () => document.documentElement.classList.add('reference-background-unavailable');
  probe.src = desktop
    ? 'https://stgcanaisdigitais.blob.core.windows.net/canaisdigitais/img/bg-select-city-desktop.svg'
    : 'https://stgcanaisdigitais.blob.core.windows.net/canaisdigitais/img/bg-select-city-mobile.svg';
}

checkReferenceBackground();
window.matchMedia('(min-width: 1024px)').addEventListener('change', checkReferenceBackground);

function formatDocument(value) {
  const digits = onlyDigits(value).slice(0, 14);
  if (digits.length <= 11) {
    let output = digits.slice(0, 3);
    if (digits.length > 3) output += `.${digits.slice(3, 6)}`;
    if (digits.length > 6) output += `.${digits.slice(6, 9)}`;
    if (digits.length > 9) output += `-${digits.slice(9, 11)}`;
    return output;
  }
  let output = digits.slice(0, 2);
  if (digits.length > 2) output += `.${digits.slice(2, 5)}`;
  if (digits.length > 5) output += `.${digits.slice(5, 8)}`;
  if (digits.length > 8) output += `/${digits.slice(8, 12)}`;
  if (digits.length > 12) output += `-${digits.slice(12, 14)}`;
  return output;
}

function isRepeatedDigits(value) {
  return /^(\d)\1+$/.test(value);
}

function isValidCpf(value) {
  const cpf = onlyDigits(value);
  if (cpf.length !== 11 || isRepeatedDigits(cpf)) return false;
  const digit = length => {
    let sum = 0;
    for (let index = 0; index < length; index += 1) sum += Number(cpf[index]) * (length + 1 - index);
    const remainder = (sum * 10) % 11;
    return remainder === 10 ? 0 : remainder;
  };
  return digit(9) === Number(cpf[9]) && digit(10) === Number(cpf[10]);
}

function isValidCnpj(value) {
  const cnpj = onlyDigits(value);
  if (cnpj.length !== 14 || isRepeatedDigits(cnpj)) return false;
  const digit = weights => {
    const sum = weights.reduce((total, weight, index) => total + Number(cnpj[index]) * weight, 0);
    const remainder = sum % 11;
    return remainder < 2 ? 0 : 11 - remainder;
  };
  return digit([5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cnpj[12])
    && digit([6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]) === Number(cnpj[13]);
}

function isValidDocument(value) {
  const digits = onlyDigits(value);
  return digits.length === 11 ? isValidCpf(digits) : isValidCnpj(digits);
}

function setError(field, errorElement, message) {
  if (field) field.classList.toggle('error', Boolean(message));
  if (errorElement) errorElement.textContent = message || '';
}

function setFormStatus(form, message) {
  const container = form.closest('.flex, .simple-form, .panel');
  const status = container?.querySelector('.form-status');
  if (!status) return;
  status.textContent = message;
  status.hidden = !message;
}

function onActivate(element, handler) {
  element.addEventListener('click', handler);
  element.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handler(event);
    }
  });
}

const loginForm = document.querySelector('[data-login-form]');
if (loginForm) {
  const loginInput = document.getElementById('loginInput');
  const passwordInput = document.getElementById('passwordInput');
  const loginField = document.getElementById('loginField');
  const passwordField = document.getElementById('passwordField');
  const loginError = document.getElementById('loginError');
  const passwordError = document.getElementById('passwordError');
  const submit = loginForm.parentElement.querySelector('button[type="submit"]');
  const submitHost = submit.closest('acn-button');
  const togglePassword = document.getElementById('togglePassword');
  let mode = 'email';

  function syncSubmit() {
    const loginValid = mode === 'email'
      ? /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginInput.value.trim())
      : isValidDocument(loginInput.value);
    const enabled = loginValid && passwordInput.value.length >= 6;
    submit.disabled = !enabled;
    if (enabled) submitHost.removeAttribute('disabled');
    else submitHost.setAttribute('disabled', '');
  }

  function setMode(nextMode) {
    mode = nextMode === 'document' ? 'document' : 'email';
    document.querySelectorAll('[data-login-mode]').forEach(tab => {
      const selected = tab.dataset.loginMode === mode;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    loginInput.value = '';
    loginInput.type = mode === 'email' ? 'email' : 'tel';
    loginInput.inputMode = mode === 'email' ? 'email' : 'numeric';
    loginInput.placeholder = mode === 'email' ? 'Informe seu e-mail' : 'Informe seu CPF ou CNPJ';
    loginInput.maxLength = mode === 'email' ? 254 : 18;
    setError(loginField, loginError, '');
    setFormStatus(loginForm, '');
    syncSubmit();
  }

  document.querySelectorAll('[data-login-mode]').forEach(tab => onActivate(tab, () => setMode(tab.dataset.loginMode)));

  loginInput.addEventListener('input', () => {
    if (mode === 'document') loginInput.value = formatDocument(loginInput.value);
    setError(loginField, loginError, '');
    setFormStatus(loginForm, '');
    syncSubmit();
  });
  loginInput.addEventListener('blur', () => {
    if (!loginInput.value) return;
    const error = mode === 'email'
      ? (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginInput.value.trim()) ? '' : 'E-mail inválido')
      : (isValidDocument(loginInput.value) ? '' : 'CPF ou CNPJ inválidos');
    setError(loginField, loginError, error);
  });
  passwordInput.addEventListener('input', () => {
    setError(passwordField, passwordError, '');
    setFormStatus(loginForm, '');
    syncSubmit();
  });
  passwordInput.addEventListener('blur', () => {
    if (passwordInput.value && passwordInput.value.length < 6) setError(passwordField, passwordError, 'Mínimo de 6 caracteres.');
  });

  togglePassword.addEventListener('click', () => {
    const visible = passwordInput.type === 'password';
    passwordInput.type = visible ? 'text' : 'password';
    togglePassword.classList.toggle('is-visible', visible);
    togglePassword.setAttribute('aria-pressed', String(visible));
    togglePassword.setAttribute('aria-label', visible ? 'Ocultar senha' : 'Mostrar senha');
  });

  loginForm.addEventListener('submit', async event => {
    event.preventDefault();
    const invalidLogin = mode === 'email'
      ? !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(loginInput.value.trim())
      : !isValidDocument(loginInput.value);
    setError(loginField, loginError, invalidLogin ? (mode === 'email' ? 'E-mail inválido' : 'CPF ou CNPJ inválidos') : '');
    setError(passwordField, passwordError, passwordInput.value.length < 6 ? 'Mínimo de 6 caracteres.' : '');
    syncSubmit();
    if (invalidLogin || passwordInput.value.length < 6 || loginForm.dataset.busy) return;

    loginForm.dataset.busy = 'true';
    submit.disabled = true;
    submitHost.setAttribute('disabled', '');
    setFormStatus(loginForm, '');
    try {
      const next = new URLSearchParams(location.search).get('next') || '';
      const dashboard = await import('./dashboard.js');
      const login = mode === 'document' ? onlyDigits(loginInput.value) : loginInput.value.trim();
      await dashboard.authenticate(login, passwordInput.value, next);
      passwordInput.value = '';
    } catch (error) {
      setFormStatus(loginForm, error.message || 'Não foi possível continuar no momento. Tente novamente.');
    } finally {
      delete loginForm.dataset.busy;
      if (document.body.dataset.page !== 'dashboard') syncSubmit();
    }
  });

  setMode('email');
}

document.querySelectorAll('[data-document-form]').forEach(form => {
  const input = form.querySelector('input[name="document"]');
  const field = form.querySelector('acn-form-input');
  const error = form.querySelector('acn-form-error');
  const submit = document.querySelector(`button[type="submit"][form="${form.id}"]`);
  const submitHost = submit.closest('acn-button');

  function syncSubmit() {
    const enabled = isValidDocument(input.value);
    submit.disabled = !enabled;
    if (enabled) submitHost.removeAttribute('disabled');
    else submitHost.setAttribute('disabled', '');
  }

  input.addEventListener('input', () => {
    input.value = formatDocument(input.value);
    setError(field, error, '');
    setFormStatus(form, '');
    syncSubmit();
  });
  input.addEventListener('blur', () => {
    if (input.value && !isValidDocument(input.value)) setError(field, error, 'CPF ou CNPJ inválidos');
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!isValidDocument(input.value)) {
      setError(field, error, 'CPF ou CNPJ inválidos');
      syncSubmit();
      return;
    }
    setFormStatus(form, 'Não foi possível continuar no momento. Tente novamente.');
  });
  syncSubmit();
});

document.querySelectorAll('[data-assistive]').forEach(button => {
  button.addEventListener('click', () => {
    const pressed = button.getAttribute('aria-pressed') !== 'true';
    button.setAttribute('aria-pressed', String(pressed));
  });
});

const cookieBanner = document.getElementById('cookie-banner');
const cookieController = document.getElementById('adopt-controller-button');
const preferences = document.getElementById('cookie-preferences');
const preferencesClose = document.getElementById('preferences-close');
let preferencesLastFocus = null;

function showCookieBanner(show) {
  cookieBanner.hidden = !show;
  cookieBanner.setAttribute('aria-hidden', String(!show));
  cookieController.setAttribute('aria-expanded', String(show));
}

function showPreferences(show) {
  if (show) {
    preferencesLastFocus = document.activeElement;
    preferences.hidden = false;
    document.body.style.overflow = 'hidden';
    preferencesClose.focus({ preventScroll: true });
  } else {
    preferences.hidden = true;
    document.body.style.overflow = '';
    if (preferencesLastFocus && document.contains(preferencesLastFocus)) preferencesLastFocus.focus({ preventScroll: true });
  }
}

cookieController.addEventListener('click', () => showCookieBanner(cookieBanner.hidden));
document.getElementById('adopt-preferences-button').addEventListener('click', () => showPreferences(true));
document.getElementById('adopt-accept-all-button').addEventListener('click', () => showCookieBanner(false));
document.getElementById('adopt-do-not-sell-button').addEventListener('click', () => showCookieBanner(false));
preferencesClose.addEventListener('click', () => showPreferences(false));
document.getElementById('preferences-reject').addEventListener('click', () => {
  preferences.querySelectorAll('input:not([disabled])').forEach(input => { input.checked = false; });
  showPreferences(false);
  showCookieBanner(false);
});
document.getElementById('preferences-save').addEventListener('click', () => {
  showPreferences(false);
  showCookieBanner(false);
});
preferences.addEventListener('click', event => {
  if (event.target === preferences) showPreferences(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !preferences.hidden) showPreferences(false);
});
document.querySelectorAll('.preference-more').forEach(button => {
  button.addEventListener('click', () => {
    const expanded = button.getAttribute('aria-expanded') === 'true';
    button.setAttribute('aria-expanded', String(!expanded));
    button.textContent = expanded ? 'Mostre mais' : 'Mostre menos';
    const description = button.parentElement.querySelector('p');
    description.hidden = expanded;
  });
});
