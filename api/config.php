<?php
/**
 * NORTH HAVEN FINE FURNITURE - PRODUCTION HOSTINGER CONFIGURATION
 * Server-side configuration for MySQL/MariaDB & Gemini API.
 * Compatible with Hostinger Shared Hosting (PHP 8.0+).
 *
 * For Hostinger shared hosting without server environment variables,
 * create an untracked `api/config.local.php` file defining `DB_PASS` and `GEMINI_API_KEY`.
 */

$localConfig = __DIR__ . '/config.local.php';
if (file_exists($localConfig)) {
    require_once $localConfig;
}

if (!defined('DB_HOST')) {
    define('DB_HOST', getenv('DB_HOST') ?: '127.0.0.1');
}
if (!defined('DB_PORT')) {
    define('DB_PORT', (int)(getenv('DB_PORT') ?: 3306));
}
if (!defined('DB_NAME')) {
    define('DB_NAME', getenv('DB_NAME') ?: 'u463894253_NorthHavenCa2');
}
if (!defined('DB_USER')) {
    define('DB_USER', getenv('DB_USER') ?: 'u463894253_northhavenca');
}
if (!defined('DB_PASS')) {
    define('DB_PASS', getenv('DB_PASS') ?: '');
}
if (!defined('GEMINI_API_KEY')) {
    define('GEMINI_API_KEY', getenv('GEMINI_API_KEY') ?: '');
}
