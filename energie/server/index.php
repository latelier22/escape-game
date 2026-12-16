<?php
declare(strict_types=1);
namespace MissionEnergie;
define('WP_USE_THEMES',false);
require rtrim($_SERVER['DOCUMENT_ROOT'],'/').'/wp-load.php';
nocache_headers();
header('X-Frame-Options: SAMEORIGIN');
header('X-Content-Type-Options: nosniff');
$home = home_url('/mission-energie/');
$api = isset($_GET['api']);
if (!is_user_logged_in()) {
    if($api) wp_send_json(['error'=>'Session expirée. Reconnectez-vous.'],401);
    wp_safe_redirect(wp_login_url($home));
    exit;
}
if (!$api) {
    header('Content-Type: text/html; charset=UTF-8');
    readfile(dirname(__DIR__).'/server/page.html');
    exit;
}
require dirname(__DIR__).'/server/rules.php';
$user=get_current_user_id();
$prefix='_mission_energie_v1_';
$action='mission-energie-v1';
$progress=static function()use($user,$prefix){
    $solved=[];
    foreach(range(1,24) as $q)if(get_user_meta($user,$prefix.$q,true)==='1')$solved[]=$q;
    return state($solved,get_user_meta($user,$prefix.'exit',true)==='1');
};
$method=$_SERVER['REQUEST_METHOD'];
if($method==='GET')wp_send_json($progress()+['nonce'=>wp_create_nonce($action),'logout'=>wp_logout_url($home),'name'=>wp_get_current_user()->display_name]);
if($method!=='POST')wp_send_json(['error'=>'Méthode refusée.'],405);
if(!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'',$action))wp_send_json(['error'=>'Session expirée. Rechargez la page.'],403);
if((int)($_SERVER['CONTENT_LENGTH']??0)>4096)wp_send_json(['error'=>'Réponse trop longue.'],413);
$input=json_decode(file_get_contents('php://input',false,null,0,4097),true);
$q=$input['q']??null;
$a=$input['answer']??null;
if(!is_int($q)||$q<1||$q>25||!is_string($a)||mb_strlen($a)>350)wp_send_json(['error'=>'Réponse invalide.'],400);
$before=$progress();
if($q===25){
    if(in_array(null,$before['digits'],true))wp_send_json(['error'=>'Validez les six postes avant le code.'],409);
    $error=hash_equals(DIGITS,trim($a))?'':'Code incorrect. Relisez les chiffres dans l’ordre des postes.';
    $key=$prefix.'exit';
}else{
    $error=validate($q,$a);
    $key=$prefix.$q;
}
if($error===''){
    update_user_meta($user,$key,'1');
    if(get_user_meta($user,$key,true)!=='1')wp_send_json(['error'=>'Sauvegarde impossible. Réessayez.'],503);
}
wp_send_json($progress()+['error'=>$error]);
