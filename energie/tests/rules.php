<?php
declare(strict_types=1);
namespace MissionEnergie;
require __DIR__.'/../server/rules.php';
$valid=str_split('BDCACADBDBBDACACBDCDCABA');
$ok=0;
function check($condition,$name){
    global $ok;
    if(!$condition)throw new \Exception("Échec : $name");
    ++$ok;
}
$done=[];
foreach($valid as $i=>$a){
    $q=$i+1;
    check(validate($q,$a)==='', "Q$q");
    check(validate($q,'')!=='',"vide $q");
    if(isset(CHOICES[$q]))foreach(['A','B','C','D'] as $x)check((validate($q,$x)==='')===($x===$a),"Q$q / $x");
    $done[]=$q;

}
$ids=array_merge(...ROOMS);sort($ids);
check($ids===range(1,24),'24 questions distinctes');
$passes=[];$answers=[];
foreach(ROOMS as $room=>$row){
    check(count($row)===6,'6 postes');
    for($i=0;$i<=6;$i++){
        $st=state(array_merge($answers,array_slice($row,0,$i)),$passes);
        check(allowed($st,$room,0)===($i>=4),"seuil $room $i");
        check(allowed($st,$room,$row[0]),"poste $room");
        check(!allowed($st,$room+1,0) && !allowed($st,$room+1,ROOMS[$room+1][0]??1),'salle suivante fermée');
    }
    array_push($answers,...array_slice($row,0,4));$passes[]=$room;
    check(state($answers,$passes)['level']===$room+1,'reprise');
}
check(state(range(1,24),[])['level']===0,'anciens acquis sans sauter les pièces');
check(!allowed(state([1,1,1,1],[]),0,0),'doublons');
foreach(range(1,24) as $missing){
    $partial=array_values(array_diff(range(1,24),[$missing]));
    $partial[]=$partial[0];
    check(!allowed(state($partial,[0,1,2,3]),4,0),"sortie bloquée sans Q$missing");
}
check(!allowed(state(range(1,24),[0,1,2]),4,0),'quatrième passage obligatoire');
$full=state(range(1,24),[0,1,2,3]);
check(allowed($full,4,0)&&!allowed($full,4,1)&&!$full['finished'],'porte finale accessible');
check(state(range(1,24),[0,1,2,3,4])['finished'],'victoire après passage');
check(count(CHOICES)===24,'24 QCM');
foreach (range(1,24) as $q)check(validate($q,'AB')!=='' && validate($q,'E')!=='',"choix invalide $q");
foreach(ROOMS as $room=>$row){
    $before=array_merge(...array_slice(ROOMS,0,$room));
    foreach($row as $id){
        $test=preview_move(['solved'=>$before,'level'=>$room],$room,$id,CHOICES[$id]);
        check(in_array($id,$test['solved'],true),"test Q$id");
    }
    $door=preview_move(['solved'=>array_merge($before,array_slice($row,0,4)),'level'=>$room],$room,0,'');
    check($door['level']===$room+1,"passage simulé $room");
}
check(preview_move(['solved'=>range(1,24),'level'=>4],4,0,'')['finished'],'victoire simulée');
echo "$ok vérifications réussies\n";
