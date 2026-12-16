<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
ini_set('session.use_strict_mode', '1');
session_set_cookie_params(['httponly'=>true,'samesite'=>'Strict','secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off','path'=>'/adventure-3d/']);
session_start();
function respond(array $data, int $code=200): never { http_response_code($code); echo json_encode($data, JSON_UNESCAPED_UNICODE); exit; }
try {
    $directory = getenv('SNT_DATA_DIR') ?: __DIR__.'/data';
    if (!is_dir($directory) && !mkdir($directory, 0700, true)) throw new RuntimeException('Storage');
    $db = new PDO('sqlite:'.$directory.'/progress.sqlite', null, null, [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $db->exec('CREATE TABLE IF NOT EXISTS progress (player TEXT NOT NULL, puzzle TEXT NOT NULL, PRIMARY KEY(player,puzzle))');
    $_SESSION['player'] ??= bin2hex(random_bytes(24));
    $_SESSION['csrf'] ??= bin2hex(random_bytes(24));
    $player = $_SESSION['player'];
    $answers = require __DIR__.'/answers.php';
    if ($_SERVER['REQUEST_METHOD'] === 'POST') {
        if (!hash_equals($_SESSION['csrf'], $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '')) respond(['error'=>'Session expirée. Recharge la page.'],403);
        if ((int)($_SERVER['CONTENT_LENGTH'] ?? 0) > 2048) respond(['error'=>'Réponse trop longue.'],413);
        $input = json_decode(file_get_contents('php://input'),true);
        if (!is_array($input) || !is_string($input['id'] ?? null) || !is_string($input['answer'] ?? null)) respond(['error'=>'Requête invalide.'],400);
        if (microtime(true) - ($_SESSION['lastAttempt'] ?? 0) < 0.6) respond(['error'=>'Attends un instant avant de réessayer.'],429);
        $_SESSION['lastAttempt'] = microtime(true);
        $id = $input['id'];
        if (!isset($answers[$id])) respond(['error'=>'Énigme inconnue.'],404);
        // Même ordre de progression que le client, y compris après reconnexion.
        $root = dirname(__DIR__);
        $dir = is_file($root.'/public/levels.json') ? $root.'/public/' : $root.'/dist/';
        $read = static fn(string $file) => json_decode(file_get_contents($dir.$file), true, 32, JSON_THROW_ON_ERROR);
        $stmt = $db->prepare('SELECT puzzle FROM progress WHERE player=?');
        $stmt->execute([$player]);
        $done = $stmt->fetchAll(PDO::FETCH_COLUMN);
        $found = false;
        foreach ($read('levels.json') as $file) {
            $required = array_column($read($file)['objects'], 'id');
            if (in_array($id, $required, true)) { $found = true; break; }
            if (array_diff($required, $done)) respond(['error'=>'Termine la salle précédente.'], 403);
        }
        if (!$found) respond(['error'=>'Énigme indisponible.'], 404);
        $correct = in_array(strtolower(trim($input['answer'])), $answers[$id], true);
        if ($correct) { $stmt=$db->prepare('INSERT OR IGNORE INTO progress VALUES (?,?)'); $stmt->execute([$player,$id]); }
    } elseif ($_SERVER['REQUEST_METHOD'] !== 'GET') { header('Allow: GET, POST'); respond(['error'=>'Méthode refusée.'],405); }
    $stmt=$db->prepare('SELECT puzzle FROM progress WHERE player=?'); $stmt->execute([$player]);
    respond(['csrf'=>$_SESSION['csrf'],'solved'=>$stmt->fetchAll(PDO::FETCH_COLUMN),'correct'=>$correct ?? null]);
} catch (Throwable $error) { error_log((string)$error); respond(['error'=>'Le service de sauvegarde est indisponible.'],503); }
