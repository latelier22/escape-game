<?php
declare(strict_types=1);
namespace MissionEnergie;
require __DIR__.'/../server/rules.php';
$valid=['B','D','Elle stocke la production du jour pour éclairer la nuit.','1,0 kWh','C','A','La tension nominale en volts','600 Wh','D','B','2 kWh car les énergies s’additionnent','384 V','A','C','rouler vite et activer le chauffage','300 km','B','D','Non, à cause des frottements.','50 000 J','C','A','Non, il faut un couple générateur pour charger la batterie.','160 kJ'];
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
foreach([4=>'1 000 Wh',8=>'0,6 kWh',12=>'0.384 kV',16=>'300000 m',20=>'50 kJ',24=>'160000 J'] as $q=>$a)
    check(str_contains(validate($q,$a),'équivalente'),"conversion $q");
foreach([[3,'Pour avoir plus de puissance'],[3,'Elle stocke'],[4,'1'],[4,'10 kWh'],[7,'La puissance'],[11,'2 kWh'],[11,'1 kWh les énergies s’additionnent'],[15,'rouler vite et vitesse élevée'],[15,'chauffage'],[19,'Non'],[19,'Oui, avec des pertes'],[23,'Toutes les descentes rechargent automatiquement'],[23,'Non'],[24,'160 J']] as [$q,$a])
    check(validate($q,$a)!=='',"refus $q $a");
foreach([[3,'Stocker le jour pour restituer la nuit'],[7,'U'],[11,'2 kWh, la tension double'],[15,'froid et vent de face'],[19,'Non, il y a des pertes'],[20,"50 000 J"],[23,'Non, en roue libre sans génératrice active, la batterie ne se recharge pas par ce mécanisme']] as [$q,$a])
    check(validate($q,$a)==='',"variante $q $a");
foreach(range(1,24) as $missing){
    $partial=array_values(array_diff(range(1,24),[$missing]));
    $partial[]=$partial[0];
    check(!allowed(state($partial,[0,1,2,3]),4,0),"sortie bloquée sans Q$missing");
}
check(!allowed(state(range(1,24),[0,1,2]),4,0),'quatrième passage obligatoire');
$full=state(range(1,24),[0,1,2,3]);
check(allowed($full,4,0)&&!allowed($full,4,1)&&!$full['finished'],'porte finale accessible');
check(state(range(1,24),[0,1,2,3,4])['finished'],'victoire après passage');
foreach (["2 kWh car les tensions s'ajoutent en série", "2 kWh car les tensions s’additionnent", "Deux kWh, on additionne les tensions", "2 kWh : somme des tensions", "2 kWh car la tension double"] as $answer)
    check(validate(11,$answer)==='', "Q11 accepté : $answer");
foreach (["2 kWh", "1 kWh car les tensions s’ajoutent", "2 kWh car les tensions ne s’ajoutent pas", "2 kWh car la capacité en Ah double"] as $answer)
    check(validate(11,$answer)!=='', "Q11 refusé : $answer");
echo "$ok vérifications réussies\n";
