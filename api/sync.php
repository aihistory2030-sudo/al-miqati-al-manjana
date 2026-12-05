<?php
// المِيقَاتي · المَنجَانة — واجهة المزامنة والتحكم عن بُعد السحابي للإمام (Cloud Sync API)
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-cache, no-store, must-revalidate');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$dataDir = __DIR__ . '/data';
if (!is_dir($dataDir)) {
    @mkdir($dataDir, 0750, true);
    @file_put_contents($dataDir . '/.htaccess', "Deny from all\n");
}

function cleanCode($raw) {
    $c = strtoupper(preg_replace('/[^A-Za-z0-9\-_]/', '', (string)$raw));
    return substr($c, 0, 24);
}

function getRoomPath($dataDir, $code) {
    return $dataDir . '/room_' . hash('sha256', $code) . '.json';
}

function loadRoom($path) {
    if (!file_exists($path)) {
        return ['pinHash' => '', 'state' => null, 'commands' => [], 'updatedAt' => 0];
    }
    $decoded = json_decode(@file_get_contents($path), true);
    return is_array($decoded) ? $decoded : ['pinHash' => '', 'state' => null, 'commands' => [], 'updatedAt' => 0];
}

function saveRoom($path, $room) {
    $room['updatedAt'] = time();
    @file_put_contents($path, json_encode($room, JSON_UNESCAPED_UNICODE), LOCK_EX);
}

$action = $_GET['action'] ?? '';
$body = json_decode(file_get_contents('php://input'), true);
if (!is_array($body)) $body = [];

$code = cleanCode($_GET['code'] ?? ($body['code'] ?? ''));
if (strlen($code) < 3) {
    http_response_code(400);
    echo json_encode(['ok' => false, 'error' => 'INVALID_CODE']);
    exit;
}

$path = getRoomPath($dataDir, $code);
$room = loadRoom($path);

// 1. شاشة المسجد ترفع حالتها الحالية وتضبط رمز PIN إن وُجد
if ($action === 'state' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $pin = trim((string)($body['pin'] ?? ''));
    $room['pinHash'] = $pin !== '' ? hash('sha256', $code . ':' . $pin) : '';
    $room['state'] = [
        'mosqueName' => mb_substr((string)($body['mosqueName'] ?? ''), 0, 120),
        'wilayaName' => mb_substr((string)($body['wilayaName'] ?? ''), 0, 120),
        'nextPrayer' => mb_substr((string)($body['nextPrayer'] ?? ''), 0, 40),
        'countdown'  => mb_substr((string)($body['countdown'] ?? ''), 0, 20),
        'theme'      => mb_substr((string)($body['theme'] ?? ''), 0, 40),
        'layout'     => mb_substr((string)($body['layout'] ?? ''), 0, 24),
        'seenAt'     => time()
    ];
    saveRoom($path, $room);
    echo json_encode(['ok' => true, 'updatedAt' => $room['updatedAt']]);
    exit;
}

// 2. شاشة المسجد تسحب الأوامر الجديدة من الإمام وتُفرّغ الطابور
if ($action === 'poll') {
    $cmds = is_array($room['commands'] ?? null) ? $room['commands'] : [];
    if (count($cmds) > 0) {
        $room['commands'] = [];
        saveRoom($path, $room);
    }
    echo json_encode(['ok' => true, 'commands' => $cmds, 'serverTime' => time()]);
    exit;
}

// 3. هاتف الإمام يقرأ حالة المسجد الحالية
if ($action === 'info') {
    echo json_encode([
        'ok' => true,
        'code' => $code,
        'requiresPin' => ($room['pinHash'] ?? '') !== '',
        'state' => $room['state'] ?? null,
        'online' => isset($room['state']['seenAt']) && (time() - (int)$room['state']['seenAt']) < 60
    ]);
    exit;
}

// 4. هاتف الإمام يرسل أمراً للشاشة (إطفاء، أذكار، جنازة عاجلة، +1 إقامة، تغيير قالب...)
if ($action === 'command' && $_SERVER['REQUEST_METHOD'] === 'POST') {
    $expectedHash = (string)($room['pinHash'] ?? '');
    if ($expectedHash !== '') {
        $givenPin = trim((string)($body['pin'] ?? ''));
        if (hash('sha256', $code . ':' . $givenPin) !== $expectedHash) {
            http_response_code(403);
            echo json_encode(['ok' => false, 'error' => 'INVALID_PIN']);
            exit;
        }
    }

    $cmd = [
        'id' => uniqid('cmd_', true),
        'action' => mb_substr((string)($body['action'] ?? ''), 0, 40),
        'value'  => $body['value'] ?? null,
        'title'  => mb_substr((string)($body['title'] ?? ''), 0, 140),
        'body'   => mb_substr((string)($body['body'] ?? ''), 0, 400),
        'minutes'=> isset($body['minutes']) ? (int)$body['minutes'] : 10,
        'at'     => time()
    ];

    if (!is_array($room['commands'] ?? null)) $room['commands'] = [];
    $room['commands'][] = $cmd;
    // الاحتفاظ بآخر 20 أمراً كحد أقصى
    if (count($room['commands']) > 20) {
        $room['commands'] = array_slice($room['commands'], -20);
    }
    saveRoom($path, $room);
    echo json_encode(['ok' => true, 'queued' => $cmd['id']]);
    exit;
}

http_response_code(400);
echo json_encode(['ok' => false, 'error' => 'UNKNOWN_ACTION']);
