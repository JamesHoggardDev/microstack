<?php

require_once __DIR__.'/../vendor/autoload.php';

(new Laravel\Lumen\Bootstrap\LoadEnvironmentVariables(
    dirname(__DIR__)
))->bootstrap();

date_default_timezone_set('UTC');

$app = new Laravel\Lumen\Application(dirname(__DIR__));

use Illuminate\Contracts\Debug\ExceptionHandler;
use Illuminate\Contracts\Console\Kernel as ConsoleKernel;

$app->singleton(ExceptionHandler::class, App\Exceptions\Handler::class);
$app->singleton(ConsoleKernel::class, App\Console\Kernel::class);

$app->withFacades();
$app->withEloquent();

/**
 * Configs
 */
$app->configure('auth');
$app->configure('cache');
$app->configure('database');

/**
 * Global middleware
 */
$app->middleware([
    App\Http\Middleware\CorsMiddleware::class,
]);

/**
 * Route middleware
 */
$app->routeMiddleware([
    'auth' => App\Http\Middleware\Authenticate::class,
    'jwt'  => PHPOpenSourceSaver\JWTAuth\Http\Middleware\Authenticate::class,
]);

/**
 * Service providers
 */
$app->register(Illuminate\Cache\CacheServiceProvider::class);
$app->register(Illuminate\Redis\RedisServiceProvider::class);
$app->register(PHPOpenSourceSaver\JWTAuth\Providers\LumenServiceProvider::class);

$app->router->group(['namespace' => 'App\Http\Controllers'], function ($router) {
    require __DIR__.'/../routes/web.php';
});

return $app;
