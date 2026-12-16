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
    check(count(array_filter(state($done,false)['digits']))===intdiv($q,4),"chiffres $q");
}
check(implode('',state($done,false)['digits'])==='164356','sortie');
check(state([4,8,12,16,20,24],false)['digits']===array_fill(0,6,null),'calculs seuls');
foreach([4=>'1 000 Wh',8=>'0,6 kWh',12=>'0.384 kV',16=>'300000 m',20=>'50 kJ',24=>'160000 J'] as $q=>$a)
    check(str_contains(validate($q,$a),'équivalente'),"conversion $q");
foreach([[3,'Pour avoir plus de puissance'],[3,'Elle stocke'],[4,'1'],[4,'10 kWh'],[7,'La puissance'],[11,'2 kWh'],[11,'1 kWh les énergies s’additionnent'],[15,'rouler vite et vitesse élevée'],[15,'chauffage'],[19,'Non'],[19,'Oui, avec des pertes'],[23,'Toutes les descentes rechargent automatiquement'],[23,'Non'],[24,'160 J']] as [$q,$a])
    check(validate($q,$a)!=='',"refus $q $a");
foreach([[3,'Stocker le jour pour restituer la nuit'],[7,'U'],[11,'2 kWh, la tension double'],[15,'froid et vent de face'],[19,'Non, il y a des pertes'],[20,"50 000 J"],[23,'Non, en roue libre sans génératrice active, la batterie ne se recharge pas par ce mécanisme']] as [$q,$a])
    check(validate($q,$a)==='',"variante $q $a");
echo "$ok vérifications réussies\n";
