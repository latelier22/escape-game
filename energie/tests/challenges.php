<?php
declare(strict_types=1);
namespace MissionEnergie;
function wp_salt($scheme){return "test-only";}
function get_userdata($id){return (object)["roles"=>["eleve"],"ID"=>$id];}
function atelier_snt_is_admin0($user){return $user->ID===1;}
require __DIR__.'/../server/challenges.php';
$db=quiz_db(':memory:');
function must($v){if(!$v)throw new \Exception('échec défis');}
function refused(callable $fn){try{$fn();}catch(\InvalidArgumentException $e){return;}must(false);}
$row=['texte'=>'Planète rouge ?','choix'=>['Mercure','Mars','Vénus','Neptune'],'reponse'=>'B','explication'=>'Sol rouge.'];
$data=['titre'=>'Planètes','theme'=>'Astronomie','questions'=>[$row]];
foreach([['choix'=>['A','B']],['choix'=>['A','a','C','D']],['texte'=>'<script>'],['reponse'=>'E'],['explication'=>'']] as $invalid){
 refused(fn()=>quiz_data(['questions'=>[$invalid+$row]]+$data));
}
refused(fn()=>quiz_data(['questions'=>[$row,$row]]+$data));
$id=quiz_run($db,2,false,['op'=>'import','quiz'=>$data])['id'];
$op=static fn($user,$action,$answers=[])=>quiz_run($db,$user,$user===1,['op'=>$action,'id'=>$id,'answers'=>$answers]);
must(!$op(3,'list')['items']);
refused(fn()=>$op(3,'play'));refused(fn()=>$op(2,'publish'));refused(fn()=>$op(2,'submit'));
must(!isset($op(2,'play')['quiz']['questions'][0]['reponse']));
must($op(2,'submit',['B'])['score']===1);
refused(fn()=>$op(3,'publish'));
$op(2,'publish');must(count($op(3,'list')['items'])===1);
must($op(3,'submit',['B'])['score']===1);
must($op(3,'submit',['C'])['score']===0);
must($op(3,'list')['items'][0]['best']===1);
refused(fn()=>$op(3,'hide'));refused(fn()=>$op(3,'remove'));
$op(1,'hide');must(!$op(3,'list')['items']);refused(fn()=>$op(2,'publish'));$op(2,'remove');
must(!$op(2,'list')['items']);echo "Défis : validation, test, confidentialité, publication, score et retrait OK\n";

$final=static fn($uid,$args=[])=>quiz_run($db,$uid,false,$args+['op'=>'final']);
refused(fn()=>$final(2));
$publish=static function($uid,$title)use($data,$row,$db){
    $quiz=['titre'=>$title,'questions'=>[$row,['texte'=>'Autre question ?']+$row]]+$data;
    $key=quiz_run($db,$uid,$uid===1,['op'=>'import','quiz'=>$quiz])['id'];
    foreach(['submit','publish'] as $action)quiz_run($db,$uid,$uid===1,['op'=>$action,'id'=>$key,'answers'=>['B','B']]);
    return $key;
};
$publish(1,'Prof');
$publish(2,'Premier');
$key=$publish(3,'Second');
quiz_run($db,3,false,['op'=>'import','quiz'=>$data]);
must($op(2,'list')['finalCount']===2);
$draw=$final(2);
$qs=$draw['quiz']['questions'];
must(count($qs)===2&&count(array_unique(array_column($qs,'source')))===2);
must(!isset($qs[0]['reponse'])&&!isset($qs[1]['explication']));
$submit=['op'=>'final-submit','answers'=>['A','B'],'picks'=>$draw['picks'],'signature'=>$draw['signature']];
refused(fn()=>$final(3,$submit));
refused(fn()=>$final(2,['answers'=>['A']]+$submit));
refused(fn()=>$final(2,['picks'=>array_slice($draw['picks'],1)]+$submit));
$publish(3,'Troisième');
must($final(2,$submit)['score']===1);
must($op(2,'list')['lastFinal']===['score'=>1,'total'=>2]);
must($op(3,'list')['lastFinal']===null);
quiz_run($db,1,true,['op'=>'hide','id'=>$key]);
refused(fn()=>$final(2,$submit));
must($op(2,'list')['finalCount']===2);
echo "Épreuve finale OK\n";
$preview=static fn($args)=>quiz_run($db,1,true,$args+['preview'=>true]);
$trial=$preview(['op'=>'final']);
$preview(['op'=>'final-submit','answers'=>['B','B'],'signature'=>$trial['signature'],'picks'=>$trial['picks']]);
must($op(1,'list')['lastFinal']===null);
$quizId=$trial['picks'][0][0];
$preview(['op'=>'submit','id'=>$quizId,'answers'=>['B','B']]);
must(!(int)$db->query('SELECT count(*) FROM scores WHERE player=1')->fetchColumn());
refused(fn()=>$preview(['op'=>'hide','id'=>$quizId]));
refused(fn()=>quiz_run($db,2,false,['op'=>'final','preview'=>true]));
echo "Mode test des défis OK\n";
