<?php

declare(strict_types=1);

$requestPath = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';

if (PHP_SAPI === 'cli-server') {
    $publicFile = __DIR__ . '/public' . $requestPath;
    if ($requestPath !== '/' && is_file($publicFile)) {
        return false;
    }
}

$routes = [
    '/' => ['login-home', 'Login - Minha BRK'],
    '/home' => ['login-home', 'Login - Minha BRK'],
    '/login' => ['login-home', 'Login - Minha BRK'],
    '/brk-facil/vont' => ['login-home', 'Login - Minha BRK'],
    '/login/dados-de-login' => ['login-form', 'Login - Minha BRK'],
    '/login/esqueci-minha-senha' => ['forgot-password', 'Esqueci minha senha - Minha BRK'],
    '/cadastro' => ['register-welcome', 'Cadastro - Minha BRK'],
    '/cadastro/documento' => ['register-document', 'Cadastro - Minha BRK'],
];

if (str_starts_with($requestPath, '/home-logado') || str_starts_with($requestPath, '/cdc/')) {
    $page = 'dashboard';
    $pageTitle = 'Página Inicial - Minha BRK';
} else {
    [$page, $pageTitle] = $routes[$requestPath] ?? $routes['/'];
}

if (!function_exists('asset')) {
    function asset(string $name): string
    {
        return '/assets/' . rawurlencode($name);
    }
}

if (!function_exists('e')) {
    function e(string $value): string
    {
        return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
    }
}

if (!function_exists('svg')) {
    function svg(string $name): string
    {
        $contents = file_get_contents(__DIR__ . '/public/assets/' . basename($name));
        return is_string($contents) ? $contents : '';
    }
}

require __DIR__ . '/templates/page.php';
