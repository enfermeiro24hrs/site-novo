<app-login-form>
  <div class="content animated slideInRight">
    <div class="text">
      <p class="line is-medium is-size-20">Acessar minha conta</p>
      <p class="is-medium is-size-16">Para acessar utilizar seu CPF ou CNPJ ou e-mail e sua senha</p>
      <acn-icon icon="fa-arrow-circle-down" class="ico-arrow" width="16" height="16" aria-hidden="true"><?= svg('arrow-circle-down.svg') ?></acn-icon>
    </div>
    <div class="content__form">
      <div class="tabs-header-container tabs-mobile" role="tablist" aria-label="Tipo de acesso">
        <div class="tab-header left active" role="tab" tabindex="0" aria-selected="true" data-login-mode="email"><label>E-mail</label></div>
        <div class="tab-header right" role="tab" tabindex="0" aria-selected="false" data-login-mode="document"><label>CPF/CNPJ</label></div>
      </div>
      <div class="flex">
        <p class="question is-medium is-size-20">Dados de acesso</p>
        <form novalidate class="form" id="loginForm" data-login-form>
          <acn-form-input class="input" id="loginField">
            <label class="acn-input__label" for="loginInput">Login</label>
            <div class="acn-input">
              <input id="loginInput" name="login" type="email" placeholder="Informe seu e-mail" class="acn-input__input" autocomplete="username">
            </div>
            <acn-form-error id="loginError" aria-live="polite"></acn-form-error>
          </acn-form-input>
          <acn-form-input class="input" id="passwordField">
            <label class="acn-input__label" for="passwordInput">Senha</label>
            <div class="acn-input">
              <input id="passwordInput" name="password" type="password" placeholder="Informe sua senha" class="acn-input__input acn-input__input--has-icon-end" autocomplete="current-password">
              <button type="button" class="acn-input__icon-end" id="togglePassword" aria-label="Mostrar senha" aria-pressed="false">
                <acn-icon class="acn-input__icon" icon="fa-eye" width="16" height="16"><?= svg('eye.svg') ?></acn-icon>
              </button>
            </div>
            <acn-form-error id="passwordError" aria-live="polite"></acn-form-error>
          </acn-form-input>
          <div class="forgot-password is-medium is-size-12"><a href="/login/esqueci-minha-senha">Esqueci minha senha</a></div>
        </form>
        <acn-button class="is-fullWidth button" label="Acessar minha conta" disabled>
          <button class="acn-button" type="submit" form="loginForm" disabled><span class="acn-button__label">Acessar minha conta</span></button>
        </acn-button>
        <p class="form-status" role="status" hidden></p>
      </div>
    </div>
  </div>
</app-login-form>
