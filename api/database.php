<?php
/**
 * NORTH HAVEN FINE FURNITURE - DATABASE CONNECTION MANAGEMENT
 * Hostinger MySQL / MariaDB Driver (PHP 8.0+)
 */

require_once __DIR__ . '/config.php';

function get_db_connection() {
    static $conn = null;
    if ($conn !== null) {
        return $conn;
    }

    if (function_exists('mysqli_report')) {
        mysqli_report(MYSQLI_REPORT_OFF);
    }

    $port = defined('DB_PORT') ? (int)DB_PORT : 3306;
    $conn = @new mysqli(DB_HOST, DB_USER, DB_PASS, DB_NAME, $port);

    if ($conn->connect_error) {
        error_log("Hostinger DB Connection Error: " . $conn->connect_error);
        $conn = false;
        return false;
    }

    $conn->set_charset("utf8mb4");
    return $conn;
}
