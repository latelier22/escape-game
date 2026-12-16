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
    $passes=[];
    foreach(range(0,count(ROOMS)) as $i)if(get_user_meta($user,$prefix.'door_'.$i,true)==='1')$passes[]=$i;
    return state($solved,$passes);
};
$method=$_SERVER['REQUEST_METHOD'];
require dirname(__DIR__).'/server/messages.php';
if ($_GET['api']==='sessions') {
    require dirname(__DIR__).'/server/sessions.php';
    world_api($method,$action,'/var/www/mission-energie/shared/world.sqlite');
}
if ($_GET['api']==='blackout') {
    require dirname(__DIR__).'/server/blackout.php';
    blackout_api($method,$action,$progress()['finished']);
}
if ($_GET['api']==='challenges') {
    require dirname(__DIR__).'/server/challenges.php';
    quiz_api($method,$action,$progress()['finished'],'/var/www/mission-energie/shared/challenges.sqlite');
}
if ($_GET['api']==='messages') mail_api($method,$action);
if($method==='GET')wp_send_json($progress()+['mailRole'=>mail_role(),'nonce'=>wp_create_nonce($action),'logout'=>wp_logout_url($home),'name'=>wp_get_current_user()->display_name]);
if($method!=='POST')wp_send_json(['error'=>'Méthode refusée.'],405);
if(!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'',$action))wp_send_json(['error'=>'Session expirée. Rechargez la page.'],403);
if((int)($_SERVER['CONTENT_LENGTH']??0)>4096)wp_send_json(['error'=>'Réponse trop longue.'],413);
$input=json_decode(file_get_contents('php://input',false,null,0,4097),true);
$q=$input['q']??null;
$a=$input['answer']??null;
$room=$input['room']??null;
if(!is_int($q)||!is_int($room)||!is_string($a)||mb_strlen($a)>350)
    wp_send_json(['error'=>'Rechargez la mission pour accéder aux nouvelles salles.'],400);
if(isset($_GET['preview'])){
    if(mail_role()!=='admin')wp_send_json(['error'=>'Accès refusé.'],403);
    wp_send_json(preview_move($input,$room,$q,$a));
}
if(!allowed($progress(),$room,$q))wp_send_json(['error'=>'Poste ou porte verrouillé. Rechargez votre progression.'],409);
$error=$q===0?'':validate($q,$a);
$key=$prefix.($q===0?'door_'.$room:$q);
if($error===''){
    update_user_meta($user,$key,'1');
    if(get_user_meta($user,$key,true)!=='1')wp_send_json(['error'=>'Sauvegarde impossible. Réessayez.'],503);
}
wp_send_json($progress()+['error'=>$error]);
