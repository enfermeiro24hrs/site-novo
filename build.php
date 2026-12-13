<?php

declare(strict_types=1);

$routes = [
    '/' => 'index.html',
    '/home' => 'home/index.html',
    '/login' => 'login/index.html',
    '/login/dados-de-login' => 'login/dados-de-login/index.html',
    '/login/esqueci-minha-senha' => 'login/esqueci-minha-senha/index.html',
    '/cadastro' => 'cadastro/index.html',
    '/cadastro/documento' => 'cadastro/documento/index.html',
    '/home-logado' => 'home-logado/index.html',
    '/cdc/selecao' => 'cdc/selecao/index.html',
];

foreach ($routes as $route => $target) {
    $_SERVER['REQUEST_URI'] = $route;

    ob_start();
    require __DIR__ . '/index.php';
    $html = ob_get_clean();

    if (!is_string($html) || trim($html) === '') {
        fwrite(STDERR, "Não foi possível gerar a página estática para {$route}.\n");
        exit(1);
    }

    $targetPath = __DIR__ . '/public/' . $target;
    $targetDirectory = dirname($targetPath);
    if (!is_dir($targetDirectory) && !mkdir($targetDirectory, 0775, true) && !is_dir($targetDirectory)) {
        fwrite(STDERR, "Não foi possível criar o diretório para {$route}.\n");
        exit(1);
    }

    if (file_put_contents($targetPath, $html) === false) {
        fwrite(STDERR, "Não foi possível gravar a página {$route}.\n");
        exit(1);
    }
}
