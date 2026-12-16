<?php
declare(strict_types=1);
namespace MissionEnergie;

function blackout_api(string $method,string $action,bool $won):void{
    $role=mail_role();
    if($role!=='admin'&&(! $won||$role!=='student'))wp_send_json(['error'=>'Terminez Mission Énergie pour entrer.'],403);
    $preview=isset($_GET['preview']);
    if($preview&&$role!=='admin')wp_send_json(['error'=>'Accès refusé.'],403);
    $uid=get_current_user_id();
    $prefix='_mission_blackout_v1_';
    $stage=0;
    while($stage<6&&get_user_meta($uid,$prefix.$stage,true)==='1')++$stage;
    // Les anciens onglets ne connaissent que les trois premiers objectifs.
    $limit=($_GET['chapter']??'')==='2'?6:3;
    if($method==='GET')wp_send_json(['stage'=>min($limit,$stage)]);
    if($method!=='POST')wp_send_json(['error'=>'Méthode refusée.'],405);
    if(!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'',$action))wp_send_json(['error'=>'Rechargez le jeu pour renouveler la session.'],403);
    $in=json_decode(file_get_contents('php://input',false,null,0,512),true);
    $step=$in['step']??null;
    $answer=$in['answer']??null;
    if(!is_int($step)||$step<0||$step>=$limit||(!$preview&&$step>$stage))wp_send_json(['error'=>'Étape inaccessible. Revenez au dernier point de reprise.'],409);
    if($answer!==['lamp','C','B','B','D','A'][$step])wp_send_json(['error'=>'Réponse incorrecte. Consultez l’indice puis réessayez.'],422);
    if($preview)wp_send_json(['stage'=>$step+1]);
    if($step===$stage){
        update_user_meta($uid,$prefix.$step,'1');
        if(get_user_meta($uid,$prefix.$step,true)!=='1')wp_send_json(['error'=>'Sauvegarde impossible. Réessayez.'],503);
    }
    wp_send_json(['stage'=>min($limit,max($step+1,$stage))]);
}
