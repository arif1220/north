<?php
/**
 * NORTH HAVEN FINE FURNITURE - PRODUCTION REST API HANDLER
 * Hostinger Shared Hosting (PHP 8.0+ / MySQL / MariaDB)
 */

// Restrict CORS safely (never emit wildcard * with Authorization headers)
$origin = $_SERVER['HTTP_ORIGIN'] ?? '';
$host = $_SERVER['HTTP_HOST'] ?? '';
$allowedOrigins = [
    'https://' . $host,
    'http://' . $host,
    'https://northhavenca.com',
    'https://www.northhavenca.com'
];
if ($origin && in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: " . $origin);
    header("Vary: Origin");
} elseif ($host) {
    header("Access-Control-Allow-Origin: https://" . $host);
}
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once __DIR__ . '/config.php';
require_once __DIR__ . '/database.php';

$conn = get_db_connection();
$db_connected = ($conn !== false);

$uri = parse_url($_SERVER['REQUEST_URI'] ?? '/', PHP_URL_PATH) ?: '/';
$uri = rtrim($uri, '/') ?: '/';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';
$rawBody = file_get_contents('php://input');
$body = json_decode($rawBody ?: '{}', true);
if (!is_array($body)) {
    $body = [];
}

function json_res($data, $code = 200) {
    http_response_code($code);
    echo json_encode($data, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    exit();
}

function get_bearer_token() {
    $headers = function_exists('getallheaders') ? getallheaders() : [];
    $authHeader = $headers['Authorization']
        ?? $headers['authorization']
        ?? $_SERVER['HTTP_AUTHORIZATION']
        ?? $_SERVER['REDIRECT_HTTP_AUTHORIZATION']
        ?? '';
    if (preg_match('/Bearer\s+(.+)$/i', $authHeader, $matches)) {
        return trim($matches[1]);
    }
    return '';
}

function get_authenticated_admin() {
    global $conn, $db_connected;
    $token = get_bearer_token();
    if (!$db_connected || empty($token) || strlen($token) < 32) {
        return null;
    }

    $stmt = $conn->prepare("SELECT id, username, email, role FROM users WHERE auth_token = ? LIMIT 1");
    if (!$stmt) {
        return null;
    }
    $stmt->bind_param("s", $token);
    $stmt->execute();
    $res = $stmt->get_result();
    if ($res && $row = $res->fetch_assoc()) {
        if (($row['role'] ?? '') === 'admin') {
            return $row;
        }
    }
    return null;
}

function verify_admin_auth() {
    $user = get_authenticated_admin();
    if (!$user) {
        json_res(["success" => false, "error" => "Unauthorized: Valid admin session required"], 401);
    }
    return $user;
}

function map_product_row($row) {
    return [
        "id" => $row['id'],
        "name" => $row['name'],
        "slug" => $row['slug'],
        "sku" => $row['sku'] ?? '',
        "category" => $row['category'],
        "subcategory" => $row['subcategory'] ?? '',
        "description" => $row['description'] ?? '',
        "shortDescription" => $row['short_description'] ?? '',
        "price" => $row['price'] ?? '',
        "material" => $row['material'] ?? '',
        "color" => $row['color'] ?? '',
        "finish" => $row['finish'] ?? '',
        "dimensions" => $row['dimensions'] ?? '',
        "features" => json_decode($row['features_json'] ?? '[]', true) ?: [],
        "specifications" => json_decode($row['specifications_json'] ?? '{}', true) ?: new stdClass(),
        "availability" => $row['availability'] ?? 'In Stock',
        "leadTime" => $row['lead_time'] ?? 'Immediate Delivery',
        "image" => $row['image'] ?? '',
        "gallery" => json_decode($row['gallery_json'] ?? '[]', true) ?: [],
        "tags" => json_decode($row['tags_json'] ?? '[]', true) ?: [],
        "seoTitle" => $row['seo_title'] ?? '',
        "seoDescription" => $row['seo_description'] ?? '',
        "isFeatured" => (bool)$row['is_featured'],
        "isBestseller" => (bool)$row['is_bestseller'],
        "isNew" => (bool)$row['is_new'],
        "published" => (bool)$row['published']
    ];
}

function map_page_row($row) {
    $rawContent = $row['content'] ?? '';
    $parsed = json_decode($rawContent, true);
    if (!is_array($parsed)) {
        $parsed = ["text" => $rawContent, "blocks" => [], "draftBlocks" => []];
    }
    return [
        "id" => $row['id'],
        "title" => $row['title'],
        "slug" => $row['slug'],
        "content" => $parsed['text'] ?? ($parsed['content'] ?? ''),
        "seoTitle" => $parsed['seoTitle'] ?? '',
        "seoDescription" => $row['meta_description'] ?? '',
        "metaDescription" => $row['meta_description'] ?? '',
        "published" => (bool)$row['published'],
        "blocks" => $parsed['blocks'] ?? [],
        "draftBlocks" => $parsed['draftBlocks'] ?? ($parsed['blocks'] ?? []),
        "updatedAt" => $row['updated_at']
    ];
}

// ====================================================================
// 1. HEALTH CHECK
// ====================================================================
if ($uri === '/api/health') {
    json_res([
        "status" => "ok",
        "brand" => "NORTH HAVEN FINE FURNITURE",
        "db_connected" => $db_connected,
        "environment" => "PHP REST API"
    ]);
}

// ====================================================================
// 2. ADMIN AUTHENTICATION (/api/admin/setup-status, /setup, /login, /change-password, /verify, /logout)
// ====================================================================
if ($uri === '/api/admin/setup-status' && $method === 'GET') {
    if (!$db_connected) {
        json_res(["needsSetup" => false]);
    }
    $stmt = $conn->prepare("SELECT password_hash FROM users WHERE role = 'admin' LIMIT 1");
    $stmt->execute();
    $row = $stmt->get_result()->fetch_assoc();
    $hash = (string)($row['password_hash'] ?? '');
    json_res(["needsSetup" => ($hash === '' || $hash === '__UNCLAIMED__')]);
}

if ($uri === '/api/admin/setup' && $method === 'POST') {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $username = trim((string)($body['username'] ?? 'admin')) ?: 'admin';
    $password = (string)($body['password'] ?? '');

    if (strlen($password) < 8) {
        json_res(["success" => false, "error" => "Password must be at least 8 characters"], 400);
    }

    $checkStmt = $conn->prepare("SELECT id, password_hash FROM users WHERE role = 'admin' LIMIT 1");
    $checkStmt->execute();
    $existing = $checkStmt->get_result()->fetch_assoc();

    if ($existing && ($existing['password_hash'] ?? '') !== '' && $existing['password_hash'] !== '__UNCLAIMED__') {
        json_res(["success" => false, "error" => "Administrator account has already been configured."], 403);
    }

    $newHash = password_hash($password, PASSWORD_BCRYPT);
    $token = bin2hex(random_bytes(32));

    if ($existing) {
        $uid = (int)$existing['id'];
        $upd = $conn->prepare("UPDATE users SET username = ?, password_hash = ?, auth_token = ? WHERE id = ?");
        $upd->bind_param("sssi", $username, $newHash, $token, $uid);
        $upd->execute();
    } else {
        $email = strpos($username, '@') !== false ? $username : ($username . '@northhavenca.com');
        $ins = $conn->prepare("INSERT INTO users (username, email, password_hash, role, auth_token) VALUES (?, ?, ?, 'admin', ?)");
        $ins->bind_param("ssss", $username, $email, $newHash, $token);
        $ins->execute();
        $uid = (int)$conn->insert_id;
    }

    json_res([
        "success" => true,
        "token" => $token,
        "user" => [
            "id" => $uid,
            "username" => $username,
            "role" => "admin"
        ]
    ], 201);
}

if ($uri === '/api/admin/login' && $method === 'POST') {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $usernameOrEmail = trim((string)($body['username'] ?? $body['email'] ?? 'admin'));
    $password = (string)($body['password'] ?? '');

    if ($password === '') {
        json_res(["success" => false, "error" => "Password is required"], 400);
    }

    $stmt = $conn->prepare("SELECT id, username, email, password_hash, role FROM users WHERE username = ? OR email = ? LIMIT 1");
    $stmt->bind_param("ss", $usernameOrEmail, $usernameOrEmail);
    $stmt->execute();
    $user = $stmt->get_result()->fetch_assoc();

    if (!$user || $user['password_hash'] === '__UNCLAIMED__' || !password_verify($password, $user['password_hash'])) {
        json_res(["success" => false, "error" => "Invalid admin credentials"], 401);
    }

    if (($user['role'] ?? '') !== 'admin') {
        json_res(["success" => false, "error" => "Forbidden: Administrator privileges required"], 403);
    }

    $token = bin2hex(random_bytes(32));
    $userId = (int)$user['id'];
    $update = $conn->prepare("UPDATE users SET auth_token = ? WHERE id = ?");
    $update->bind_param("si", $token, $userId);
    $update->execute();

    json_res([
        "success" => true,
        "token" => $token,
        "user" => [
            "id" => $userId,
            "username" => $user['username'],
            "email" => $user['email'],
            "role" => $user['role']
        ]
    ]);
}

if ($uri === '/api/admin/change-password' && $method === 'POST') {
    $authUser = verify_admin_auth();
    $currentPassword = (string)($body['currentPassword'] ?? '');
    $newPassword = (string)($body['newPassword'] ?? '');

    if (strlen($newPassword) < 8) {
        json_res(["success" => false, "error" => "New password must be at least 8 characters"], 400);
    }

    $uid = (int)$authUser['id'];
    $sel = $conn->prepare("SELECT password_hash FROM users WHERE id = ? LIMIT 1");
    $sel->bind_param("i", $uid);
    $sel->execute();
    $row = $sel->get_result()->fetch_assoc();

    if (!$row || !password_verify($currentPassword, $row['password_hash'])) {
        json_res(["success" => false, "error" => "Current admin password is incorrect"], 401);
    }

    $newHash = password_hash($newPassword, PASSWORD_BCRYPT);
    $upd = $conn->prepare("UPDATE users SET password_hash = ? WHERE id = ?");
    $upd->bind_param("si", $newHash, $uid);
    $upd->execute();

    json_res(["success" => true]);
}

if ($uri === '/api/admin/verify' && $method === 'GET') {
    $user = verify_admin_auth();
    json_res([
        "success" => true,
        "user" => [
            "id" => (int)$user['id'],
            "username" => $user['username'],
            "email" => $user['email'],
            "role" => $user['role']
        ]
    ]);
}

if ($uri === '/api/admin/logout' && $method === 'POST') {
    $user = verify_admin_auth();
    $userId = (int)$user['id'];
    $stmt = $conn->prepare("UPDATE users SET auth_token = NULL WHERE id = ?");
    $stmt->bind_param("i", $userId);
    $stmt->execute();
    json_res(["success" => true]);
}

// ====================================================================
// 3. PRODUCTS API (/api/products)
// ====================================================================
if ($uri === '/api/products' || strpos($uri, '/api/products/') === 0) {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $pathParts = explode('/', trim($uri, '/'));

    // GET /api/products/{id_or_slug}
    if (count($pathParts) === 3 && $pathParts[1] === 'products' && $method === 'GET') {
        $term = $pathParts[2];
        $isAdmin = (get_authenticated_admin() !== null);
        $sql = $isAdmin
            ? "SELECT * FROM products WHERE id = ? OR slug = ? LIMIT 1"
            : "SELECT * FROM products WHERE (id = ? OR slug = ?) AND published = 1 LIMIT 1";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ss", $term, $term);
        $stmt->execute();
        $res = $stmt->get_result();

        if ($row = $res->fetch_assoc()) {
            json_res(map_product_row($row));
        }
        json_res(["success" => false, "error" => "Product not found"], 404);
    }

    // DELETE /api/products/{id}
    if (count($pathParts) === 3 && $pathParts[1] === 'products' && $method === 'DELETE') {
        verify_admin_auth();
        $id = $pathParts[2];
        $stmt = $conn->prepare("DELETE FROM products WHERE id = ?");
        $stmt->bind_param("s", $id);
        $stmt->execute();
        json_res(["success" => true, "deleted" => $stmt->affected_rows > 0]);
    }

    // PUT /api/products/{id}
    if (count($pathParts) === 3 && $pathParts[1] === 'products' && $method === 'PUT') {
        verify_admin_auth();
        $id = $pathParts[2];
        $name = trim((string)($body['name'] ?? 'Product'));
        if ($name === '') {
            json_res(["success" => false, "error" => "Product name is required"], 400);
        }
        $slugSource = trim((string)($body['slug'] ?? '')) ?: $name;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $slugSource)), '-');
        $sku = trim((string)($body['sku'] ?? ''));
        $category = trim((string)($body['category'] ?? 'Living Room'));
        $subcategory = trim((string)($body['subcategory'] ?? ''));
        $description = (string)($body['description'] ?? '');
        $shortDesc = (string)($body['shortDescription'] ?? '');
        $price = (string)($body['price'] ?? '');
        $material = (string)($body['material'] ?? '');
        $color = (string)($body['color'] ?? '');
        $finish = (string)($body['finish'] ?? '');
        $dimensions = (string)($body['dimensions'] ?? '');
        $availability = (string)($body['availability'] ?? 'In Stock');
        $leadTime = (string)($body['leadTime'] ?? 'Immediate Delivery');
        $image = (string)($body['image'] ?? '');
        $galleryJson = json_encode($body['gallery'] ?? [], JSON_UNESCAPED_SLASHES);
        $featuresJson = json_encode($body['features'] ?? [], JSON_UNESCAPED_SLASHES);
        $specs = $body['specifications'] ?? new stdClass();
        $specsJson = json_encode(empty($specs) ? new stdClass() : $specs, JSON_UNESCAPED_SLASHES);
        $tagsJson = json_encode($body['tags'] ?? [], JSON_UNESCAPED_SLASHES);
        $seoTitle = (string)($body['seoTitle'] ?? '');
        $seoDesc = (string)($body['seoDescription'] ?? '');
        $isFeatured = !empty($body['isFeatured']) ? 1 : 0;
        $isBestseller = !empty($body['isBestseller']) ? 1 : 0;
        $isNew = !empty($body['isNew']) ? 1 : 0;
        $published = isset($body['published']) ? (!empty($body['published']) ? 1 : 0) : 1;

        $stmt = $conn->prepare(
            "UPDATE products SET name=?, slug=?, sku=?, category=?, subcategory=?, description=?, short_description=?, price=?, material=?, color=?, finish=?, dimensions=?, availability=?, lead_time=?, image=?, gallery_json=?, features_json=?, specifications_json=?, tags_json=?, seo_title=?, seo_description=?, is_featured=?, is_bestseller=?, is_new=?, published=? WHERE id=?"
        );
        $stmt->bind_param(
            "sssssssssssssssssssssiiiis",
            $name, $slug, $sku, $category, $subcategory, $description, $shortDesc, $price,
            $material, $color, $finish, $dimensions, $availability, $leadTime, $image,
            $galleryJson, $featuresJson, $specsJson, $tagsJson, $seoTitle, $seoDesc,
            $isFeatured, $isBestseller, $isNew, $published, $id
        );

        if (!$stmt->execute()) {
            $code = ($conn->errno === 1062) ? 409 : 500;
            json_res(["success" => false, "error" => $conn->errno === 1062 ? "Slug already exists on another product" : "Failed to update product"], $code);
        }

        json_res(["success" => true, "id" => $id, "slug" => $slug]);
    }

    // GET /api/products
    if ($uri === '/api/products' && $method === 'GET') {
        $isAdmin = (get_authenticated_admin() !== null);
        $sql = $isAdmin
            ? "SELECT * FROM products ORDER BY created_at DESC"
            : "SELECT * FROM products WHERE published = 1 ORDER BY created_at DESC";
        $res = $conn->query($sql);
        $products = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $products[] = map_product_row($row);
            }
        }
        json_res($products);
    }

    // POST /api/products
    if ($uri === '/api/products' && $method === 'POST') {
        verify_admin_auth();
        $id = trim((string)($body['id'] ?? '')) ?: ('nh-' . round(microtime(true) * 1000));
        $name = trim((string)($body['name'] ?? ''));
        if ($name === '') {
            json_res(["success" => false, "error" => "Product name is required"], 400);
        }
        $slugSource = trim((string)($body['slug'] ?? '')) ?: $name;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $slugSource)), '-');
        $sku = trim((string)($body['sku'] ?? '')) ?: ('NH-PRD-' . rand(100, 999));
        $category = trim((string)($body['category'] ?? 'Living Room'));
        $subcategory = trim((string)($body['subcategory'] ?? ''));
        $description = (string)($body['description'] ?? '');
        $shortDesc = (string)($body['shortDescription'] ?? '');
        $price = (string)($body['price'] ?? '');
        $material = (string)($body['material'] ?? '');
        $color = (string)($body['color'] ?? '');
        $finish = (string)($body['finish'] ?? '');
        $dimensions = (string)($body['dimensions'] ?? '');
        $availability = (string)($body['availability'] ?? 'In Stock');
        $leadTime = (string)($body['leadTime'] ?? 'Immediate Delivery');
        $image = (string)($body['image'] ?? '');
        $galleryJson = json_encode($body['gallery'] ?? [], JSON_UNESCAPED_SLASHES);
        $featuresJson = json_encode($body['features'] ?? [], JSON_UNESCAPED_SLASHES);
        $specs = $body['specifications'] ?? new stdClass();
        $specsJson = json_encode(empty($specs) ? new stdClass() : $specs, JSON_UNESCAPED_SLASHES);
        $tagsJson = json_encode($body['tags'] ?? [], JSON_UNESCAPED_SLASHES);
        $seoTitle = (string)($body['seoTitle'] ?? '');
        $seoDesc = (string)($body['seoDescription'] ?? '');
        $isFeatured = !empty($body['isFeatured']) ? 1 : 0;
        $isBestseller = !empty($body['isBestseller']) ? 1 : 0;
        $isNew = !empty($body['isNew']) ? 1 : 0;
        $published = isset($body['published']) ? (!empty($body['published']) ? 1 : 0) : 1;

        $stmt = $conn->prepare(
            "INSERT INTO products (id, name, slug, sku, category, subcategory, description, short_description, price, material, color, finish, dimensions, availability, lead_time, image, gallery_json, features_json, specifications_json, tags_json, seo_title, seo_description, is_featured, is_bestseller, is_new, published)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE
             name=?, slug=?, sku=?, category=?, subcategory=?, description=?, short_description=?, price=?, material=?, color=?, finish=?, dimensions=?, availability=?, lead_time=?, image=?, gallery_json=?, features_json=?, specifications_json=?, tags_json=?, seo_title=?, seo_description=?, is_featured=?, is_bestseller=?, is_new=?, published=?"
        );
        $stmt->bind_param(
            "ssssssssssssssssssssssiiiisssssssssssssssssssssiiii",
            $id, $name, $slug, $sku, $category, $subcategory, $description, $shortDesc, $price,
            $material, $color, $finish, $dimensions, $availability, $leadTime, $image,
            $galleryJson, $featuresJson, $specsJson, $tagsJson, $seoTitle, $seoDesc,
            $isFeatured, $isBestseller, $isNew, $published,
            $name, $slug, $sku, $category, $subcategory, $description, $shortDesc, $price,
            $material, $color, $finish, $dimensions, $availability, $leadTime, $image,
            $galleryJson, $featuresJson, $specsJson, $tagsJson, $seoTitle, $seoDesc,
            $isFeatured, $isBestseller, $isNew, $published
        );

        if (!$stmt->execute()) {
            $code = ($conn->errno === 1062) ? 409 : 500;
            json_res(["success" => false, "error" => $conn->errno === 1062 ? "Duplicate slug exists" : "Failed to save product"], $code);
        }

        json_res(["success" => true, "id" => $id, "slug" => $slug], 201);
    }
}

// ====================================================================
// 4. PAGES & VISUAL BUILDER API (/api/pages)
// ====================================================================
if ($uri === '/api/pages' || strpos($uri, '/api/pages/') === 0) {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $pathParts = explode('/', trim($uri, '/'));

    if (count($pathParts) === 3 && $pathParts[1] === 'pages' && $method === 'DELETE') {
        verify_admin_auth();
        $id = $pathParts[2];
        $stmt = $conn->prepare("DELETE FROM pages WHERE id = ? OR slug = ?");
        $stmt->bind_param("ss", $id, $id);
        $stmt->execute();
        json_res(["success" => true]);
    }

    if (count($pathParts) === 3 && $pathParts[1] === 'pages' && $method === 'GET') {
        $term = $pathParts[2];
        $isAdmin = (get_authenticated_admin() !== null);
        $sql = $isAdmin
            ? "SELECT * FROM pages WHERE id = ? OR slug = ? LIMIT 1"
            : "SELECT * FROM pages WHERE (id = ? OR slug = ?) AND published = 1 LIMIT 1";
        $stmt = $conn->prepare($sql);
        $stmt->bind_param("ss", $term, $term);
        $stmt->execute();
        $res = $stmt->get_result();
        if ($row = $res->fetch_assoc()) {
            json_res(map_page_row($row));
        }
        json_res(["success" => false, "error" => "Page not found"], 404);
    }

    if ($uri === '/api/pages' && $method === 'GET') {
        $isAdmin = (get_authenticated_admin() !== null);
        $sql = $isAdmin
            ? "SELECT * FROM pages ORDER BY updated_at DESC"
            : "SELECT * FROM pages WHERE published = 1 ORDER BY updated_at DESC";
        $res = $conn->query($sql);
        $pages = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $pages[] = map_page_row($row);
            }
        }
        json_res($pages);
    }

    if ($method === 'POST' || $method === 'PUT') {
        verify_admin_auth();
        $id = (count($pathParts) === 3) ? $pathParts[2] : (trim((string)($body['id'] ?? '')) ?: ('page-' . round(microtime(true) * 1000)));
        $title = trim((string)($body['title'] ?? 'New Page'));
        $slugSource = trim((string)($body['slug'] ?? '')) ?: $title;
        $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $slugSource)), '-');
        $published = !empty($body['published']) ? 1 : 0;
        $metaDescription = (string)($body['seoDescription'] ?? $body['metaDescription'] ?? '');

        $contentArr = [
            "text" => (string)($body['content'] ?? ''),
            "seoTitle" => (string)($body['seoTitle'] ?? ''),
            "blocks" => $body['blocks'] ?? [],
            "draftBlocks" => $body['draftBlocks'] ?? ($body['blocks'] ?? [])
        ];
        $contentJson = json_encode($contentArr, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $stmt = $conn->prepare("INSERT INTO pages (id, title, slug, content, meta_description, published) VALUES (?, ?, ?, ?, ?, ?) ON DUPLICATE KEY UPDATE title=?, slug=?, content=?, meta_description=?, published=?");
        $stmt->bind_param("sssssissssi", $id, $title, $slug, $contentJson, $metaDescription, $published, $title, $slug, $contentJson, $metaDescription, $published);
        if (!$stmt->execute()) {
            $code = ($conn->errno === 1062) ? 409 : 500;
            json_res(["success" => false, "error" => "Failed to save page"], $code);
        }

        json_res(["success" => true, "id" => $id, "slug" => $slug]);
    }
}

// ====================================================================
// 5. SITE SETTINGS, HEADER, FOOTER & THEME API
// ====================================================================
if ($uri === '/api/settings' || $uri === '/api/header' || $uri === '/api/footer' || $uri === '/api/theme') {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    if ($method === 'GET') {
        $res = $conn->query("SELECT settings_json FROM site_settings WHERE id = 1 LIMIT 1");
        $stored = [];
        if ($res && $row = $res->fetch_assoc()) {
            $stored = json_decode($row['settings_json'] ?? '{}', true) ?: [];
        }
        if ($uri === '/api/header') {
            json_res($stored['header'] ?? new stdClass());
        }
        if ($uri === '/api/footer') {
            json_res($stored['footer'] ?? new stdClass());
        }
        if ($uri === '/api/theme') {
            json_res($stored['theme'] ?? new stdClass());
        }
        json_res($stored);
    }

    if ($method === 'PUT' || $method === 'POST') {
        verify_admin_auth();
        $res = $conn->query("SELECT settings_json FROM site_settings WHERE id = 1 LIMIT 1");
        $current = [];
        if ($res && $row = $res->fetch_assoc()) {
            $current = json_decode($row['settings_json'] ?? '{}', true) ?: [];
        }

        if ($uri === '/api/header') {
            $current['header'] = $body;
        } elseif ($uri === '/api/footer') {
            $current['footer'] = $body;
        } elseif ($uri === '/api/theme') {
            $current['theme'] = $body;
        } else {
            $current = array_merge($current, $body);
        }

        $brandName = (string)($current['brandName'] ?? 'NORTH HAVEN');
        $domain = (string)($current['domain'] ?? 'northhavenca.com');
        $phone = (string)($current['phone'] ?? '+1 438-985-7452');
        $whatsApp = (string)($current['whatsAppNumber'] ?? '+14389857452');
        $email = (string)($current['email'] ?? 'Info@northhavenca.com');
        $address = (string)($current['showroomAddress'] ?? '120 Norfinch Dr, North York, ON M3N, Canada');
        $json = json_encode($current, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $stmt = $conn->prepare(
            "INSERT INTO site_settings (id, brand_name, domain, phone, whatsapp_number, email, address, settings_json)
             VALUES (1, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE brand_name=?, domain=?, phone=?, whatsapp_number=?, email=?, address=?, settings_json=?"
        );
        $stmt->bind_param(
            "ssssssssssssss",
            $brandName, $domain, $phone, $whatsApp, $email, $address, $json,
            $brandName, $domain, $phone, $whatsApp, $email, $address, $json
        );
        $stmt->execute();
        json_res(["success" => true, "settings" => $current]);
    }
}

// ====================================================================
// 6. CATEGORIES API (/api/categories)
// ====================================================================
if ($uri === '/api/categories' || strpos($uri, '/api/categories/') === 0) {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $pathParts = explode('/', trim($uri, '/'));

    if (count($pathParts) === 3 && $pathParts[1] === 'categories' && $method === 'DELETE') {
        verify_admin_auth();
        $id = $pathParts[2];
        $stmt = $conn->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->bind_param("s", $id);
        $stmt->execute();
        json_res(["success" => true]);
    }

    if ($uri === '/api/categories' && $method === 'GET') {
        $res = $conn->query("SELECT * FROM categories ORDER BY display_order ASC");
        $cats = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $cats[] = [
                    "id" => $row['id'],
                    "name" => $row['name'],
                    "slug" => $row['slug'],
                    "description" => $row['description'] ?? '',
                    "image" => $row['image'] ?? '',
                    "subcategories" => json_decode($row['subcategories_json'] ?? '[]', true) ?: [],
                    "displayOrder" => (int)$row['display_order']
                ];
            }
        }
        json_res($cats);
    }

    if ($method === 'POST' || $method === 'PUT') {
        verify_admin_auth();
        // Support array sync or single category object
        $isList = isset($body[0]) || empty($body);
        $items = $isList ? $body : [$body];

        if ($isList && is_array($body)) {
            $incomingIds = array_values(array_filter(array_map(function($c) {
                return $c['id'] ?? null;
            }, $items)));
            if (count($incomingIds) > 0) {
                $placeholders = implode(',', array_fill(0, count($incomingIds), '?'));
                $types = str_repeat('s', count($incomingIds));
                $delStmt = $conn->prepare("DELETE FROM categories WHERE id NOT IN ($placeholders)");
                $delStmt->bind_param($types, ...$incomingIds);
                $delStmt->execute();
            } else {
                $conn->query("DELETE FROM categories");
            }
        }

        $stmt = $conn->prepare(
            "INSERT INTO categories (id, name, slug, description, image, subcategories_json, display_order)
             VALUES (?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE name=?, slug=?, description=?, image=?, subcategories_json=?, display_order=?"
        );

        foreach ($items as $index => $c) {
            if (!is_array($c)) continue;
            $id = (count($pathParts) === 3 && !$isList) ? $pathParts[2] : (trim((string)($c['id'] ?? '')) ?: ('cat-' . round(microtime(true) * 1000) . '-' . $index));
            $name = trim((string)($c['name'] ?? 'Category'));
            $slugSource = trim((string)($c['slug'] ?? '')) ?: $name;
            $slug = trim(strtolower(preg_replace('/[^a-z0-9]+/i', '-', $slugSource)), '-');
            $desc = (string)($c['description'] ?? '');
            $img = (string)($c['image'] ?? '');
            $subJson = json_encode($c['subcategories'] ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
            $order = (int)($c['displayOrder'] ?? ($index + 1));

            $stmt->bind_param(
                "ssssssisssssi",
                $id, $name, $slug, $desc, $img, $subJson, $order,
                $name, $slug, $desc, $img, $subJson, $order
            );
            $stmt->execute();
        }
        json_res(["success" => true]);
    }
}

// ====================================================================
// 7. HOMEPAGE SECTIONS API (/api/sections)
// ====================================================================
if ($uri === '/api/sections') {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    if ($method === 'GET') {
        $res = $conn->query("SELECT * FROM page_sections WHERE page_slug = 'home' ORDER BY section_order ASC");
        $sections = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $content = json_decode($row['content_json'] ?? '{}', true) ?: [];
                $sections[] = array_merge([
                    "id" => $row['id'],
                    "type" => $row['section_type'],
                    "title" => $row['title'],
                    "subtitle" => $row['subtitle'],
                    "order" => (int)$row['section_order'],
                    "enabled" => (bool)$row['enabled']
                ], $content);
            }
        }
        json_res($sections);
    }

    if ($method === 'PUT' || $method === 'POST') {
        verify_admin_auth();
        if (!is_array($body)) {
            json_res(["success" => false, "error" => "Expected array of sections"], 400);
        }

        $incomingIds = array_values(array_filter(array_map(function($s) {
            return $s['id'] ?? null;
        }, $body)));

        if (count($incomingIds) > 0) {
            $placeholders = implode(',', array_fill(0, count($incomingIds), '?'));
            $types = str_repeat('s', count($incomingIds));
            $delStmt = $conn->prepare("DELETE FROM page_sections WHERE page_slug = 'home' AND id NOT IN ($placeholders)");
            $delStmt->bind_param($types, ...$incomingIds);
            $delStmt->execute();
        }

        $stmt = $conn->prepare(
            "INSERT INTO page_sections (id, page_slug, title, subtitle, section_type, content_json, section_order, enabled)
             VALUES (?, 'home', ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE title=?, subtitle=?, section_type=?, content_json=?, section_order=?, enabled=?"
        );

        foreach ($body as $idx => $s) {
            if (!is_array($s)) continue;
            $id = trim((string)($s['id'] ?? '')) ?: ('sec-' . ($idx + 1));
            $type = (string)($s['type'] ?? 'featured_products');
            $title = (string)($s['title'] ?? '');
            $subtitle = (string)($s['subtitle'] ?? '');
            $order = (int)($s['order'] ?? ($idx + 1));
            $enabled = !empty($s['enabled']) ? 1 : 0;
            $contentJson = json_encode([
                "content" => (string)($s['content'] ?? ''),
                "image" => (string)($s['image'] ?? ''),
                "buttonText" => (string)($s['buttonText'] ?? ''),
                "buttonUrl" => (string)($s['buttonUrl'] ?? ''),
                "secondaryButtonText" => (string)($s['secondaryButtonText'] ?? ''),
                "secondaryButtonUrl" => (string)($s['secondaryButtonUrl'] ?? '')
            ], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

            $stmt->bind_param(
                "sssssiissssii",
                $id, $title, $subtitle, $type, $contentJson, $order, $enabled,
                $title, $subtitle, $type, $contentJson, $order, $enabled
            );
            $stmt->execute();
        }
        json_res(["success" => true]);
    }
}

// ====================================================================
// 8. INQUIRIES API (/api/inquiries)
// ====================================================================
if ($uri === '/api/inquiries' || strpos($uri, '/api/inquiries/') === 0) {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $pathParts = explode('/', trim($uri, '/'));

    if (count($pathParts) === 3 && $pathParts[1] === 'inquiries' && $method === 'PUT') {
        verify_admin_auth();
        $id = $pathParts[2];
        $status = (string)($body['status'] ?? 'new');
        if (!in_array($status, ['new', 'contacted', 'resolved'], true)) {
            json_res(["success" => false, "error" => "Invalid inquiry status"], 400);
        }
        $stmt = $conn->prepare("UPDATE contact_inquiries SET status = ? WHERE id = ?");
        $stmt->bind_param("ss", $status, $id);
        $stmt->execute();
        json_res(["success" => true, "id" => $id, "status" => $status]);
    }

    if (count($pathParts) === 3 && $pathParts[1] === 'inquiries' && $method === 'DELETE') {
        verify_admin_auth();
        $id = $pathParts[2];
        $stmt = $conn->prepare("DELETE FROM contact_inquiries WHERE id = ?");
        $stmt->bind_param("s", $id);
        $stmt->execute();
        json_res(["success" => true]);
    }

    if ($uri === '/api/inquiries' && $method === 'GET') {
        verify_admin_auth();
        $res = $conn->query("SELECT * FROM contact_inquiries ORDER BY created_at DESC");
        $inquiries = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $inquiries[] = [
                    "id" => $row['id'],
                    "name" => $row['name'],
                    "email" => $row['email'],
                    "phone" => $row['phone'],
                    "productInterest" => $row['product_interest'],
                    "message" => $row['message'],
                    "status" => $row['status'],
                    "createdAt" => $row['created_at']
                ];
            }
        }
        json_res($inquiries);
    }

    if ($uri === '/api/inquiries' && $method === 'POST') {
        $name = trim((string)($body['name'] ?? ''));
        $phone = trim((string)($body['phone'] ?? ''));
        if ($name === '' || $phone === '') {
            json_res(["success" => false, "error" => "Name and phone number are required"], 400);
        }

        $id = 'inq-' . round(microtime(true) * 1000);
        $email = trim((string)($body['email'] ?? ''));
        $interest = trim((string)($body['productInterest'] ?? 'General Furniture Inquiry'));
        $message = trim((string)($body['message'] ?? ''));

        $stmt = $conn->prepare("INSERT INTO contact_inquiries (id, name, email, phone, product_interest, message, status) VALUES (?, ?, ?, ?, ?, ?, 'new')");
        $stmt->bind_param("ssssss", $id, $name, $email, $phone, $interest, $message);
        $stmt->execute();

        json_res(["success" => true, "id" => $id], 201);
    }
}

// ====================================================================
// 9. AI CONCIERGE SETTINGS & CHAT API (/api/ai/settings, /api/ai/chat)
// ====================================================================
if ($uri === '/api/ai/settings') {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    if ($method === 'GET') {
        $res = $conn->query("SELECT * FROM ai_settings WHERE id = 1 LIMIT 1");
        if ($res && $row = $res->fetch_assoc()) {
            json_res([
                "enabled" => isset($row['enabled']) ? (bool)$row['enabled'] : true,
                "botName" => $row['bot_name'] ?? 'North Haven AI Concierge',
                "welcomeMessage" => $row['welcome_message'] ?? '',
                "systemInstructions" => $row['system_instructions'] ?? '',
                "suggestedQuestions" => json_decode($row['suggested_questions_json'] ?? '[]', true) ?: [],
                "whatsAppCtaText" => $row['whatsapp_cta_text'] ?? 'Inquire on WhatsApp (+1 438-985-7452)',
                "modelAlias" => $row['model_alias'] ?? 'gemini-4-hydrogen'
            ]);
        }
        json_res([
            "enabled" => true,
            "botName" => "North Haven AI Concierge",
            "welcomeMessage" => "Hello! Welcome to North Haven Fine Furniture. How may I help you find the perfect furniture piece for your home today?",
            "systemInstructions" => "You are the official AI Furniture Concierge for NORTH HAVEN (northhavenca.com) at 120 Norfinch Dr, North York, ON.",
            "suggestedQuestions" => [],
            "whatsAppCtaText" => "Inquire on WhatsApp (+1 438-985-7452)",
            "modelAlias" => "gemini-4-hydrogen"
        ]);
    }

    if ($method === 'PUT' || $method === 'POST') {
        verify_admin_auth();
        $enabled = isset($body['enabled']) ? (!empty($body['enabled']) ? 1 : 0) : 1;
        $botName = (string)($body['botName'] ?? 'North Haven AI Concierge');
        $welcomeMsg = (string)($body['welcomeMessage'] ?? '');
        $sysInstr = (string)($body['systemInstructions'] ?? '');
        $suggestedJson = json_encode($body['suggestedQuestions'] ?? [], JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $waCta = (string)($body['whatsAppCtaText'] ?? 'Inquire on WhatsApp (+1 438-985-7452)');
        $modelAlias = (string)($body['modelAlias'] ?? 'gemini-4-hydrogen');

        $stmt = $conn->prepare(
            "INSERT INTO ai_settings (id, enabled, bot_name, welcome_message, system_instructions, suggested_questions_json, whatsapp_cta_text, model_alias)
             VALUES (1, ?, ?, ?, ?, ?, ?, ?)
             ON DUPLICATE KEY UPDATE enabled=?, bot_name=?, welcome_message=?, system_instructions=?, suggested_questions_json=?, whatsapp_cta_text=?, model_alias=?"
        );
        $stmt->bind_param(
            "issssssissssss",
            $enabled, $botName, $welcomeMsg, $sysInstr, $suggestedJson, $waCta, $modelAlias,
            $enabled, $botName, $welcomeMsg, $sysInstr, $suggestedJson, $waCta, $modelAlias
        );
        $stmt->execute();
        json_res(["success" => true]);
    }
}

if ($uri === '/api/ai/chat' && $method === 'POST') {
    $userMsg = trim((string)($body['message'] ?? ''));
    $history = is_array($body['conversationHistory'] ?? null) ? $body['conversationHistory'] : [];

    if ($userMsg === '') {
        json_res(["error" => "Message parameter is required"], 400);
    }

    $configuredModel = 'gemini-4-hydrogen';
    $storedSystemInstructions = "You are the official AI Furniture Concierge for NORTH HAVEN (northhavenca.com) at 120 Norfinch Dr, North York, ON (+1 438-985-7452).";
    $catalogProducts = [];
    $productIds = [];

    if ($db_connected) {
        $aiRes = $conn->query("SELECT system_instructions, model_alias FROM ai_settings WHERE id = 1 LIMIT 1");
        if ($aiRes && $aiRow = $aiRes->fetch_assoc()) {
            if (!empty($aiRow['system_instructions'])) {
                $storedSystemInstructions = $aiRow['system_instructions'];
            }
            if (!empty($aiRow['model_alias'])) {
                $configuredModel = $aiRow['model_alias'];
            }
        }

        $prodRes = $conn->query("SELECT id, name, slug, category, subcategory, material, color, finish, dimensions, availability, lead_time, short_description FROM products WHERE published = 1 LIMIT 40");
        if ($prodRes) {
            while ($p = $prodRes->fetch_assoc()) {
                $catalogProducts[] = $p;
                $productIds[] = $p['id'];
            }
        }
    }

    // Resolve legacy alias to currently supported Gemini REST model
    $apiModel = ($configuredModel === 'gemini-3.6-flash' || $configuredModel === '') ? 'gemini-4-hydrogen' : $configuredModel;

    if (empty(GEMINI_API_KEY)) {
        json_res([
            "reply" => "Welcome to North Haven Fine Furniture! Visit our showroom at 120 Norfinch Dr, North York or inquire directly on WhatsApp (+1 438-985-7452) for custom sectionals, dining tables, beds, and mattresses.",
            "recommendedProductIds" => array_slice($productIds, 0, 2)
        ]);
    }

    $catalogSummary = json_encode($catalogProducts, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
    $fullSystemInstruction = $storedSystemInstructions
        . "\n\nLIVE NORTH HAVEN PRODUCT CATALOG:\n" . $catalogSummary
        . "\n\nINSTRUCTIONS:\n"
        . "1. ONLY recommend real products from the live catalog above.\n"
        . "2. Mention exact product names, materials, and dimensions.\n"
        . "3. Invite customers interested in a piece to click \"BUY NOW -> WHATSAPP\" or call +1 438-985-7452.\n"
        . "4. When recommending products, append at the very end: [[RECOMMENDED_IDS: [\"id1\", \"id2\"]]]";

    $contents = [];
    foreach ($history as $msg) {
        if (!is_array($msg) || empty($msg['content'])) continue;
        $role = (($msg['role'] ?? 'user') === 'model') ? 'model' : 'user';
        $contents[] = [
            "role" => $role,
            "parts" => [["text" => (string)$msg['content']]]
        ];
    }
    $contents[] = [
        "role" => "user",
        "parts" => [["text" => $userMsg]]
    ];

    $endpoint = "https://generativelanguage.googleapis.com/v1beta/models/" . urlencode($apiModel) . ":generateContent?key=" . urlencode(GEMINI_API_KEY);
    $payload = [
        "systemInstruction" => [
            "parts" => [["text" => $fullSystemInstruction]]
        ],
        "contents" => $contents,
        "generationConfig" => [
            "temperature" => 0.7
        ]
    ];

    $ch = curl_init($endpoint);
    curl_setopt($ch, CURLOPT_RETURNTRANSFER, true);
    curl_setopt($ch, CURLOPT_TIMEOUT, 20);
    curl_setopt($ch, CURLOPT_HTTPHEADER, ["Content-Type: application/json"]);
    curl_setopt($ch, CURLOPT_POST, true);
    curl_setopt($ch, CURLOPT_POSTFIELDS, json_encode($payload));

    $response = curl_exec($ch);
    $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    $replyText = "Welcome to North Haven! Please visit our North York showroom at 120 Norfinch Dr or message our design team on WhatsApp (+1 438-985-7452).";
    $recommended = [];

    if ($httpCode === 200 && $response) {
        $json = json_decode($response, true);
        if (!empty($json['candidates'][0]['content']['parts'][0]['text'])) {
            $replyText = $json['candidates'][0]['content']['parts'][0]['text'];
            if (preg_match('/\[\[RECOMMENDED_IDS:\s*(\[.*?\])\]\]/s', $replyText, $matches)) {
                $parsedIds = json_decode($matches[1], true);
                if (is_array($parsedIds)) {
                    $validSet = array_flip($productIds);
                    foreach ($parsedIds as $pid) {
                        if (is_string($pid) && isset($validSet[$pid])) {
                            $recommended[] = $pid;
                        }
                    }
                }
                $replyText = trim(preg_replace('/\[\[RECOMMENDED_IDS:\s*\[.*?\]\]\]/s', '', $replyText));
            }
        }
    }

    if (empty($recommended) && count($productIds) > 0) {
        $recommended = array_slice($productIds, 0, 2);
    }

    // Log conversation cleanly in DB
    if ($db_connected) {
        $convId = 'conv-' . bin2hex(random_bytes(8));
        $sessionId = trim((string)($body['sessionId'] ?? 'web'));
        $recJson = json_encode($recommended);
        $logStmt = $conn->prepare("INSERT INTO ai_conversations (id, session_id, user_message, ai_reply, recommended_product_ids) VALUES (?, ?, ?, ?, ?)");
        if ($logStmt) {
            $logStmt->bind_param("sssss", $convId, $sessionId, $userMsg, $replyText, $recJson);
            $logStmt->execute();
        }
    }

    json_res([
        "reply" => $replyText,
        "recommendedProductIds" => $recommended
    ]);
}

// ====================================================================
// 10. MEDIA LIBRARY & FILE UPLOAD API (/api/upload, /api/media)
// ====================================================================
if ($uri === '/api/upload' && $method === 'POST') {
    verify_admin_auth();
    $imageData = (string)($body['image'] ?? $body['imageData'] ?? '');
    if ($imageData === '') {
        json_res(["success" => false, "error" => "No image data provided"], 400);
    }

    if (!preg_match('/^data:image\/(jpeg|jpg|png|webp|gif);base64,([A-Za-z0-9+\/=]+)$/i', $imageData, $matches)) {
        json_res(["success" => false, "error" => "Unsupported format. Only JPG, PNG, WEBP, and GIF uploads are allowed."], 400);
    }

    $binary = base64_decode($matches[2], true);
    if ($binary === false || strlen($binary) === 0) {
        json_res(["success" => false, "error" => "Invalid base64 image payload"], 400);
    }

    // Enforce max size (10MB)
    if (strlen($binary) > 10 * 1024 * 1024) {
        json_res(["success" => false, "error" => "Image exceeds maximum 10MB limit"], 413);
    }

    // Verify genuine raster image magic bytes via getimagesizefromstring + finfo
    $imgInfo = @getimagesizefromstring($binary);
    if ($imgInfo === false) {
        json_res(["success" => false, "error" => "File is not a valid image"], 400);
    }

    $mimeToExt = [
        'image/jpeg' => 'jpg',
        'image/png' => 'png',
        'image/webp' => 'webp',
        'image/gif' => 'gif'
    ];
    $detectedMime = $imgInfo['mime'] ?? '';
    if (function_exists('finfo_open')) {
        $finfo = finfo_open(FILEINFO_MIME_TYPE);
        $finfoMime = finfo_buffer($finfo, $binary);
        finfo_close($finfo);
        if ($finfoMime) {
            $detectedMime = $finfoMime;
        }
    }

    if (!isset($mimeToExt[$detectedMime])) {
        json_res(["success" => false, "error" => "Rejected unsafe or unsupported image MIME type"], 400);
    }

    $ext = $mimeToExt[$detectedMime];
    $uploadDir = __DIR__ . '/../uploads/';
    if (!is_dir($uploadDir) && !@mkdir($uploadDir, 0755, true)) {
        json_res(["success" => false, "error" => "Failed to create uploads directory"], 500);
    }

    $fileName = 'nh_img_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $ext;
    $filePath = $uploadDir . $fileName;
    if (file_put_contents($filePath, $binary) === false) {
        json_res(["success" => false, "error" => "Failed to write uploaded image to disk"], 500);
    }

    $fileUrl = '/uploads/' . $fileName;
    $fileSizeKb = round(strlen($binary) / 1024, 1) . ' KB';
    $mediaId = 'media-' . round(microtime(true) * 1000);
    $displayName = trim((string)($body['fileName'] ?? '')) ?: $fileName;

    if ($db_connected) {
        $stmt = $conn->prepare("INSERT INTO media (id, file_name, file_path, file_type, file_size) VALUES (?, ?, ?, ?, ?)");
        $stmt->bind_param("sssss", $mediaId, $displayName, $fileUrl, $detectedMime, $fileSizeKb);
        $stmt->execute();
    }

    json_res([
        "success" => true,
        "id" => $mediaId,
        "name" => $displayName,
        "url" => $fileUrl,
        "fileName" => $fileName,
        "size" => $fileSizeKb,
        "type" => $detectedMime,
        "createdAt" => gmdate('c')
    ], 201);
}

if ($uri === '/api/media' || strpos($uri, '/api/media/') === 0) {
    if (!$db_connected) {
        json_res(["success" => false, "error" => "Database connection failed"], 500);
    }

    $pathParts = explode('/', trim($uri, '/'));

    if (count($pathParts) === 3 && $pathParts[1] === 'media' && $method === 'DELETE') {
        verify_admin_auth();
        $id = $pathParts[2];

        $sel = $conn->prepare("SELECT file_path FROM media WHERE id = ? LIMIT 1");
        $sel->bind_param("s", $id);
        $sel->execute();
        $res = $sel->get_result();
        if ($row = $res->fetch_assoc()) {
            $relPath = (string)($row['file_path'] ?? '');
            if (strpos($relPath, '/uploads/') === 0) {
                $safeFile = basename($relPath);
                $diskPath = __DIR__ . '/../uploads/' . $safeFile;
                if (is_file($diskPath)) {
                    @unlink($diskPath);
                }
            }
        }

        $stmt = $conn->prepare("DELETE FROM media WHERE id = ?");
        $stmt->bind_param("s", $id);
        $stmt->execute();
        json_res(["success" => true]);
    }

    if ($uri === '/api/media' && $method === 'GET') {
        $res = $conn->query("SELECT * FROM media ORDER BY uploaded_at DESC");
        $media = [];
        if ($res) {
            while ($row = $res->fetch_assoc()) {
                $media[] = [
                    "id" => (string)$row['id'],
                    "name" => $row['file_name'],
                    "url" => $row['file_path'],
                    "size" => $row['file_size'] ?? 'Web Asset',
                    "type" => $row['file_type'] ?? 'image/jpeg',
                    "createdAt" => $row['uploaded_at']
                ];
            }
        }
        json_res($media);
    }
}

// ====================================================================
// 11. HOSTINGER EXPORT PACKAGE API (/api/export/hostinger)
// ====================================================================
if ($uri === '/api/export/hostinger' && $method === 'GET') {
    verify_admin_auth();
    $sqlPath = __DIR__ . '/../database/north_haven_production.sql';
    $phpPath = __DIR__ . '/index.php';
    $sqlDump = is_file($sqlPath) ? file_get_contents($sqlPath) : '';
    $phpCode = is_file($phpPath) ? file_get_contents($phpPath) : '';

    json_res([
        "success" => true,
        "sqlDump" => $sqlDump,
        "sqlSchemaDump" => $sqlDump,
        "phpApiIndex" => $phpCode,
        "phpApiSkeleton" => $phpCode,
        "instructions" => "1. Upload dist/ contents to public_html/.\n2. Import database/north_haven_production.sql in phpMyAdmin.\n3. Upload api/, api.php, and .htaccess to public_html/ and configure api/config.local.php with DB_PASS and GEMINI_API_KEY."
    ]);
}

json_res(["success" => false, "error" => "Endpoint not found", "uri" => $uri], 404);
