<?php
declare(strict_types=1);
namespace MissionEnergie;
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
