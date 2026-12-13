<app-register-document>
  <div class="document animated slideInRight">
    <div class="content">
      <h1 class="is-bold">Cadastro rápido</h1>
      <div class="text"><h2 class="is-medium">Para seu primeiro acesso precisamos de alguns dados.</h2></div>
      <acn-icon icon="fa-arrow-circle-down" class="icon" width="16" height="16" aria-hidden="true"><?= svg('arrow-circle-down.svg') ?></acn-icon>
      <div class="panel">
        <p class="is-medium panel__text is-size-20">Qual é o CPF ou CNPJ do titular ?</p>
        <form class="form" id="registerDocumentForm" novalidate data-document-form data-submit-context="register">
          <acn-form-input class="input">
            <label class="acn-input__label" for="registerDocument">CPF OU CNPJ</label>
            <div class="acn-input"><input id="registerDocument" name="document" type="tel" inputmode="numeric" placeholder="Digite seu CPF ou CNPJ" class="acn-input__input" autocomplete="off" maxlength="18"></div>
            <acn-form-error aria-live="polite"></acn-form-error>
          </acn-form-input>
        </form>
        <acn-button class="is-fullWidth button" label="Próximo" disabled><button class="acn-button" type="submit" form="registerDocumentForm" disabled><span>Próximo</span></button></acn-button>
        <a href="https://minhabrk.com.br/cadastro/como-cadastrar" class="link is-size-14 is-bold tutorialLink">Dúvidas?</a>
        <p class="form-status" role="status" hidden></p>
      </div>
    </div>
  </div>
</app-register-document>
