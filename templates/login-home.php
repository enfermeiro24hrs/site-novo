<app-login-home>
  <div class="content animated slideInRight">
    <div class="text">
      <h1 data-cy="login-title" class="is-bold is-size-40 login-text">Olá</h1>
      <h2 data-cy="login-subtitle" class="is-medium is-size-20 login-text">Acessar minha conta</h2>
      <p data-cy="login-text" class="is-medium is-size-16 login-text">Aqui você tira segunda via, checa seu histórico e solicita serviços.</p>
    </div>
    <div class="content__form">
      <div class="form">
        <p class="form-question is-medium is-size-20">O que deseja fazer?</p>
        <div class="buttons">
          <acn-button class="is-fullWidth button" tabindex="0">
            <a class="acn-button" href="/login/dados-de-login">Acessar minha conta</a>
          </acn-button>
          <app-split class="split"><div class="split is-bold is-size-12">ou</div></app-split>
          <acn-button class="is-secondary is-fullWidth button" tabindex="0">
            <a class="acn-button" href="/cadastro">Quero me cadastrar</a>
          </acn-button>
        </div>
      </div>
    </div>
  </div>
</app-login-home>
