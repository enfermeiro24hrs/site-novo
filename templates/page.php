<?php
$isRegister = str_starts_with($page, 'register-');
$isDashboard = $page === 'dashboard';
$withDashboard = $isDashboard || $page === 'login-form';
$backLinks = [
    'login-home' => '/',
    'login-form' => '/login',
    'forgot-password' => '/login/dados-de-login',
    'register-welcome' => '/login',
    'register-document' => '/cadastro',
];
$backLink = $backLinks[$page] ?? '/login';
?>
<!doctype html>
<html lang="pt-BR">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta name="theme-color" content="#1976d2">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-title" content="AppRef">
  <meta name="apple-mobile-web-app-status-bar-style" content="black">
  <title><?= e($pageTitle) ?></title>
  <base href="/">
  <link rel="icon" type="image/x-icon" href="https://minhabrk.com.br/favicon.ico" onerror="this.onerror=null;this.href='/assets/favicon.ico'">
  <link rel="preconnect" href="https://minhabrk.com.br">
  <link rel="preconnect" href="https://stgcanaisdigitais.blob.core.windows.net/canaisdigitais">
  <link rel="stylesheet" href="<?= e(asset('styles.css')) ?>">
  <?php if ($withDashboard): ?><link rel="stylesheet" href="<?= e(asset('dashboard.css')) ?>"><?php endif; ?>
  <script src="<?= e(asset('app.js')) ?>" defer></script>
  <?php if ($withDashboard): ?><script type="module" src="<?= e(asset('dashboard.js')) ?>"></script><?php endif; ?>
</head>
<body data-page="<?= e($page) ?>">
  <app-root>
    <?php if (!$isDashboard): ?>
    <<?= $isRegister ? 'app-register' : 'app-login' ?>>
      <div class="wrapper">
        <div class="grid">
          <nav class="menu" aria-label="Navegação principal">
            <div class="back">
              <a class="link" href="<?= e($backLink) ?>">
                <acn-icon icon="fa-chevron-left" class="back__icon" width="16" height="16" aria-hidden="true"><i class="fas fa-chevron-left"></i></acn-icon>
                Voltar
              </a>
            </div>
            <a href="/" aria-label="Minha BRK — página inicial">
              <acn-icon icon="logo" class="logo" width="16" height="16"><?= svg('login-logo.svg') ?></acn-icon>
            </a>
            <?php if (!$isRegister): ?><a class="menu-spacer" aria-hidden="true" tabindex="-1"></a><?php endif; ?>
          </nav>

          <div class="panel animated slideInRight">
            <?php if ($page === 'login-form'): ?>
              <div class="tabs-header-container tabs-desktop" role="tablist" aria-label="Tipo de acesso">
                <div class="tab-header left active" role="tab" tabindex="0" aria-selected="true" data-login-mode="email"><label>E-mail</label></div>
                <div class="tab-header right" role="tab" tabindex="0" aria-selected="false" data-login-mode="document"><label>CPF/CNPJ</label></div>
              </div>
            <?php endif; ?>

            <?php if ($isRegister): ?>
              <div class="progress-bar"><acn-progress-bar></acn-progress-bar></div>
              <div class="panel__content">
                <router-outlet></router-outlet>
                <?php require __DIR__ . '/' . $page . '.php'; ?>
              </div>
            <?php else: ?>
              <div class="panel-body">
                <div class="panel__content">
                  <router-outlet></router-outlet>
                  <?php require __DIR__ . '/' . $page . '.php'; ?>
                </div>
              </div>
            <?php endif; ?>
          </div>
        </div>
      </div>
    </<?= $isRegister ? 'app-register' : 'app-login' ?>>
    <?php endif; ?>
    <?php if ($withDashboard): ?>
      <div id="dashboardApp"<?= $isDashboard ? '' : ' hidden' ?>>
        <?php require __DIR__ . '/dashboard.php'; ?>
      </div>
    <?php endif; ?>
  </app-root>

  <?php if ($withDashboard): ?>
  <acn-loading id="globalLoading" class="loading animated fadeIn black hydrated" aria-live="polite" aria-label="Aguarde um momento" aria-hidden="true">
    <div class="loading" aria-hidden="true">
      <div class="modal__loader">
        <div class="bullets"><div class="dot"></div><div class="dot"></div><div class="dot"></div><div class="dot"></div></div>
        <span class="loading__text">Aguarde um momento</span>
      </div>
    </div>
  </acn-loading>
  <?php endif; ?>

  <app-hand-talk>
    <div class="assistive-controls" aria-label="Recursos de acessibilidade">
      <button type="button" class="assistive-button" aria-label="Abrir recursos assistivos." aria-pressed="false" data-assistive="resources">
        <?= svg('accessibility.svg') ?>
        <span class="assistive-label">Recursos Assistivos</span>
      </button>
      <button type="button" class="assistive-button" aria-label="Abrir tradutor de língua de sinais." aria-pressed="false" data-assistive="libras">
        <?= svg('libras.svg') ?>
        <span class="assistive-label">Acessível em Libras</span>
      </button>
    </div>
  </app-hand-talk>

  <div data-adopt-top-layer>
    <button type="button" id="adopt-controller-button" aria-label="Controle sua privacidade" aria-controls="cookie-banner">
      <?= svg('cookie-lock.svg') ?>
    </button>

    <div id="cookie-banner" role="dialog" aria-modal="true" aria-labelledby="cookie-banner-title" aria-describedby="cookie-banner-content" aria-hidden="false" tabindex="-1">
      <div class="cookie-layout">
        <div class="cookie-info">
          <div class="cookie-title-row">
            <h3 id="cookie-banner-title">Controle sua privacidade</h3>
            <div><a class="cookie-brand" href="https://goadopt.io/porque-aviso/" target="_blank" rel="noopener">AdOpt</a></div>
          </div>
          <div class="cookie-copy">
            <small id="cookie-banner-content">Nosso site usa cookies para melhorar a navegação.</small>
            <span class="cookie-policies">
              <a href="https://minhabrk.com.br/politica-de-privacidade" target="_blank" rel="noopener">Política de Privacidade</a>
              <span id="adopt-divisor">-</span>
              <a href="https://minhabrk.com.br/politica-de-privacidade" target="_blank" rel="noopener">Política de Cookies</a>
            </span>
            <small class="cookie-developed">Desenvolvido por <a href="https://goadopt.io/porque-aviso/" target="_blank" rel="noopener">AdOpt</a></small>
          </div>
        </div>
        <div class="cookie-actions">
          <button type="button" id="adopt-preferences-button">Minhas opções</button>
          <button type="button" class="cookie-choice" id="adopt-do-not-sell-button">Não venda</button>
          <button type="button" class="cookie-choice" id="adopt-accept-all-button">Aceitar</button>
        </div>
      </div>
    </div>
  </div>

  <div class="cookie-preferences" id="cookie-preferences" role="dialog" aria-modal="true" aria-labelledby="cookie-preferences-title" hidden>
    <section class="cookie-preferences-panel" tabindex="-1">
      <button type="button" class="preferences-close" id="preferences-close" aria-label="Fechar preferências">×</button>
      <h2 id="cookie-preferences-title">Quem pode usar seus cookies?</h2>
      <div class="preference-group">
        <div class="preference-heading"><h3>Necessários <span>(2/2)</span></h3><input type="checkbox" checked disabled aria-label="Cookies necessários"></div>
        <p>Os cookies necessários são essenciais para o funcionamento do site, sem eles o site não funcionaria corretamente. (por exemplo, acesso a áreas seguras do site, segurança, legislação)</p>
        <button type="button" class="preference-more" aria-expanded="true">Mostre mais</button>
      </div>
      <div class="preference-group">
        <div class="preference-heading"><h3>Marketing <span>(0/1)</span></h3><input type="checkbox" aria-label="Cookies de marketing"></div>
        <p>Os cookies de marketing ou publicidade rastreiam a navegação dos visitantes e coletam dados para que a empresa possa fornecer anúncios mais relevantes de acordo com tal comportamento.</p>
        <button type="button" class="preference-more" aria-expanded="true">Mostre mais</button>
      </div>
      <div class="preference-group">
        <div class="preference-heading"><h3>Estatisticas <span>(0/1)</span></h3><input type="checkbox" aria-label="Cookies de estatísticas"></div>
        <p>Os cookies de estatísticas, ou análises, traduzem as interações dos visitantes em relatórios detalhados de comportamento, de maneira anônima.</p>
        <button type="button" class="preference-more" aria-expanded="true">Mostre mais</button>
      </div>
      <div class="preferences-footer-brand">Valorize sua privacidade com <a href="https://goadopt.io/" target="_blank" rel="noopener">AdOpt</a></div>
      <div class="preferences-actions">
        <button type="button" id="preferences-reject">Rejeitar</button>
        <button type="button" class="cookie-choice" id="preferences-save">Salvar opções</button>
      </div>
    </section>
  </div>
</body>
</html>
