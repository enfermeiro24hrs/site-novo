<app-dashboard id="dashboardShell">
  <div class="dashboard-wrapper">
    <div class="row">
      <div class="dashboard-menu-shell">
        <app-dashboard-menu class="menu">
          <aside class="menu" aria-label="Navegação da conta">
            <a class="link__logo" href="/home-logado" data-route aria-label="Minha BRK — início">
              <acn-icon class="logo" icon="logo"><?= svg('login-logo.svg') ?></acn-icon>
            </a>
            <nav class="menu__list">
              <a class="menu__item" href="/home-logado" data-route data-menu="home"><acn-icon class="icon"><i class="fas fa-home"></i></acn-icon><span class="menu__text" data-cy="menu-home">Inicio</span></a>
              <a class="menu__item" href="/home-logado/historico-de-contas" data-route data-menu="billing"><acn-icon class="icon"><i class="fas fa-file-alt"></i></acn-icon><span class="menu__text" data-cy="menu-billing">Contas</span></a>
              <a class="menu__item" href="/home-logado/historico-de-consumo" data-route data-menu="consumption"><acn-icon class="icon"><i class="fas fa-chart-bar"></i></acn-icon><span class="menu__text" data-cy="menu-consumption">Consumo</span></a>
              <a class="menu__item" href="/home-logado/servicos" data-route data-menu="services"><acn-icon class="icon"><i class="fas fa-th-large"></i></acn-icon><span class="menu__text" data-cy="menu-services">Serviços</span></a>
              <a class="menu__item" href="/home-logado/perfil" data-route data-menu="profile"><acn-icon class="icon"><i class="fas fa-user"></i></acn-icon><span class="menu__text" data-cy="menu-profile">Perfil</span></a>
            </nav>
            <div class="menu__options">
              <a class="link attendance-link" href="/home-logado/atendimento" data-route data-cy="menu-attendance">Atendimento</a>
              <a class="link logout-link" href="/login" id="dashboardLogout" data-cy="menu-logout">Sair</a>
            </div>
          </aside>
        </app-dashboard-menu>
      </div>
      <div class="menu-divider" aria-hidden="true"></div>
      <main class="page-content">
        <div class="content-wrapper" id="dashboardPage" tabindex="-1"></div>
      </main>
    </div>
  </div>

  <app-footer>
    <footer class="container">
      <section class="footer-brand">
        <a href="/home-logado" data-route aria-label="Minha BRK"><acn-icon class="footer-logo"><?= svg('login-logo.svg') ?></acn-icon></a>
      </section>
      <ul class="menu services">
        <li><a href="/home-logado/atendimento" data-route>Atendimento ao consumidor</a></li>
        <li><a href="https://www.brkambiental.com.br/noticias" target="_blank" rel="noopener">Notícias</a></li>
        <li><a href="https://www.brkambiental.com.br/quem-somos" target="_blank" rel="noopener">Institucional</a></li>
        <li><a href="https://www.brkambiental.com.br/compliance" target="_blank" rel="noopener">Compliance</a></li>
        <li><a href="https://www.canalconfidencial.com.br/brkambiental" target="_blank" rel="noopener">Canal confidencial</a></li>
        <li><a href="https://www.ri.brkambiental.com.br" target="_blank" rel="noopener">Investidores</a></li>
      </ul>
      <section class="contact">
        <h2>Acesse também</h2>
        <ul class="menu contact">
          <li><a href="http://www.sertras.com/v3/brk-ambiental-portal-fornecedores/" target="_blank" rel="noopener">Fornecedores</a></li>
          <li><a href="https://www.brkambiental.com.br/imprensa" target="_blank" rel="noopener">Imprensa</a></li>
          <li><a href="https://www.brkambiental.com.br/trabalhe-conosco" target="_blank" rel="noopener">Trabalhe conosco</a></li>
          <li><a href="https://minhabrk.com.br/politica-de-privacidade" target="_blank" rel="noopener">Política de privacidade</a></li>
          <li><a href="https://minhabrk.com.br/termos-de-uso" target="_blank" rel="noopener">Termos de uso do site</a></li>
          <li><a href="https://minhabrk.com.br/protecao-de-dados-pessoais" target="_blank" rel="noopener">Proteção de dados pessoais</a></li>
        </ul>
      </section>
      <section class="footer-phones">
        <ul class="menu phones">
          <li><span>Atendimento</span><strong>0800 644 0195</strong></li>
          <li><span>Ouvidoria</span><strong>0800 771 0012</strong></li>
          <li><span>Deficiência auditiva</span><strong>0800 771 0003</strong></li>
        </ul>
      </section>
      <section class="footer-social">
        <nav class="social-links" aria-label="Redes sociais">
          <a href="https://www.facebook.com/brk.ambiental" target="_blank" rel="noopener" aria-label="Facebook"><span>f</span></a>
          <a href="https://www.linkedin.com/company/brkambiental" target="_blank" rel="noopener" aria-label="LinkedIn"><span>in</span></a>
          <a href="https://twitter.com/brkambiental" target="_blank" rel="noopener" aria-label="Twitter"><span>t</span></a>
          <a href="https://www.instagram.com/brkambiental/" target="_blank" rel="noopener" aria-label="Instagram"><span>ig</span></a>
          <a href="https://www.youtube.com/channel/UCSqadBMo5v6E8P2e0oPhzww" target="_blank" rel="noopener" aria-label="YouTube"><span>yt</span></a>
        </nav>
        <p>© BRK Ambiental 2025.<br>Todos os direitos reservados.</p>
      </section>
      <section class="footer-legal">
        <p>A BRK Ambiental é uma das maiores empresas de saneamento básico do Brasil. Compromisso com a qualidade da água, o desenvolvimento sustentável e o atendimento ao cliente.</p>
      </section>
    </footer>
  </app-footer>

  <a class="chat-launcher" href="/home-logado/atendimento" data-route aria-label="Abrir atendimento">
    <img src="/assets/dashboard/img/attendance-chat.png" alt="" width="32" height="32">
  </a>
  <div class="dashboard-toast" id="dashboardToast" role="status" hidden></div>
</app-dashboard>
