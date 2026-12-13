<app-register-welcome>
  <div class="welcome animated slideInRight">
    <div class="content">
      <p class="is-bold is-size-40 hello">Cadastro rápido</p>
      <div class="text">
        <p class="line">Que bom ver você aqui!</p>
        <p>Para fazer seu cadastro, tenha em mãos o seu código de cliente (CDC).</p>
      </div>
      <acn-icon icon="fa-arrow-circle-down" class="icon" width="16" height="16" aria-hidden="true"><?= svg('arrow-circle-down.svg') ?></acn-icon>
      <div class="panel">
        <p class="is-medium panel__text is-size-20">Não se preocupe que é rapidinho</p>
        <acn-button data-cy="btn-access" class="is-fullWidth button"><a class="acn-button" href="/cadastro/documento">Vamos lá</a></acn-button>
        <a href="https://minhabrk.com.br/cadastro/como-cadastrar" class="link is-size-14 is-bold tutorialLink">Dúvidas?</a>
      </div>
    </div>
  </div>
</app-register-welcome>
