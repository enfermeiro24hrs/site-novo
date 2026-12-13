<app-login-reset-password>
  <div class="content animated slideInRight">
    <div class="text">
      <h1 class="is-medium is-size-20">Esqueci minha senha</h1>
      <h2 class="is-medium is-size-16">Para cadastrar sua nova senha, informe seu CPF ou CNPJ.</h2>
      <acn-icon icon="fa-arrow-circle-down" class="ico-arrow" width="16" height="16" aria-hidden="true"><?= svg('arrow-circle-down.svg') ?></acn-icon>
    </div>
    <div class="content__form simple-form">
      <p class="question is-medium is-size-20">Informe seus dados</p>
      <form class="form" id="forgotForm" novalidate data-document-form data-submit-context="forgot">
        <acn-form-input class="input">
          <label class="acn-input__label" for="forgotDocument">CPF/CNPJ</label>
          <div class="acn-input"><input id="forgotDocument" name="document" type="tel" inputmode="numeric" placeholder="Informe seu CPF ou CNPJ" class="acn-input__input" autocomplete="off" maxlength="18"></div>
          <acn-form-error aria-live="polite"></acn-form-error>
        </acn-form-input>
      </form>
      <acn-button class="is-fullWidth button" label="Próximo" disabled><button class="acn-button" type="submit" form="forgotForm" disabled>Próximo</button></acn-button>
      <p class="form-status" role="status" hidden></p>
    </div>
  </div>
</app-login-reset-password>
