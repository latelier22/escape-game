<?php
declare(strict_types=1);
namespace MissionEnergie;
// Une colonne par poste. Les numéros restent ceux de la première version WP0.
const ROOMS = [
    [1,6,11,16,19,21],
    [2,7,12,13,20,22],
    [3,8,9,14,17,23],
    [4,5,10,15,18,24],
];
const REQUIRED = 4;
const CHOICES = [1=>'B',2=>'D',5=>'C',6=>'A',9=>'D',10=>'B',13=>'A',14=>'C',17=>'B',18=>'D',21=>'C',22=>'A'];
const NUMBERS = [4=>[1,'kWh'],8=>[600,'Wh'],12=>[384,'V'],16=>[300,'km'],20=>[50000,'J'],24=>[160,'kJ']];
function calculation(int $q,string $answer): string {
    [$expected,$unit] = NUMBERS[$q];
    if (!preg_match('/^([0-9]+(?:[\s\x{202f}\x{a0}][0-9]{3})*(?:[.,][0-9]+)?)\s*([a-zA-Z]+)$/uD',trim($answer),$m))
        return "Indiquez le résultat numérique suivi de son unité ($unit).";
    $value = (float)str_replace(',','.',preg_replace('/\s+/u','',$m[1]));
    $units = match($unit){
        'km'=>['km'=>1000,'m'=>1],
        'V'=>['v'=>1,'kv'=>1000,'mv'=>0.001],
        default=>['wh'=>3600,'kwh'=>3600000,'j'=>1,'kj'=>1000,'mj'=>1000000],
    };
    $given=strtolower($m[2]);
    $target=strtolower($unit);
    if (!isset($units[$given]) || in_array($m[2],['MV','mJ'],true)) return "Vérifiez l’unité demandée ($unit).";
    if (abs($value*$units[$given]-$expected*$units[$target])>0.000001) return 'Vérifiez le calcul et les conversions.';
    return $given===$target?'':"Valeur équivalente ! Convertissez-la en $unit pour obtenir le chiffre.";
}
function validate(int $q,string $answer): string {
    if(isset(CHOICES[$q])) return trim($answer)===CHOICES[$q]?'':'Ce choix ne convient pas. Relisez la question ou consultez l’indice.';
    if(isset(NUMBERS[$q])) return calculation($q,$answer);
    $s = trim(preg_replace('/[^a-z0-9+]+/',' ',strtolower(strtr(mb_strtolower($answer),['é'=>'e','è'=>'e','ê'=>'e','ë'=>'e','î'=>'i','ï'=>'i','à'=>'a','â'=>'a','ô'=>'o','û'=>'u','ç'=>'c','œ'=>'oe','²'=>'2']))));
    $has = static fn(string $pattern):bool => preg_match('~'.$pattern.'~',$s)===1;
    $no=$has('\b(non|impossible|aucune|pas|jamais|partiel\w*|seulement|incomplet\w*)\b|ne suffit|ne garantit|ne permet') && !$has('^oui\b');
    switch($q){
        case 3:
            return $has('stock|emmagasin|conserv|accumul|gard|mettre en reserve|recharg|se charge')
              && !$has('ne .{0,30}pas (?:de |l )?(?:stock|gard|conserv|restitu)|ne stocke pas')
              && $has('nuit|plus tard|decale|autre moment|quand il (?:n y a|fait)|sans soleil|le soir|ensuite|ulterieur|puis|differe')
              && $has('restitu|redistribu|redonn|reutilis|utilis|alimente|alimenter|eclair|fourn|delivr|decharg|rendre|rend |dispos|servir|pour la nuit|la nuit venue|quand il fait nuit|pour le soir')
              ?'':'Précisez le rôle de la batterie à deux moments différents.';
        case 7:
            return $has('\b(tensions?|voltages?|volts?|u)\b') && !$has('pas (la |de )?tension|inutile')?'':'Quelle grandeur manque dans la relation du formulaire ?';
        case 11:
            if (!$has('\b(2|deux)\s*kwh\b') || $has('pas (2|deux) ?kwh'))
                return 'Additionnez les énergies des deux modules et indiquez le total en kWh.';
            if ($has('ne (?:s )?(?:additionnent|ajoutent|cumulent|doublent?) pas|capacite (?:en ah )?double'))
                return 'En série, la capacité en Ah reste identique. Que devient la tension du pack ?';
            $sum = $has('1 ?(?:kwh ?)?\+ ?1\b|(?:energie|module|stock|capacite energetique).*(addition|cumul|ajout|somm|double)|(?:addition|somme|ajout|cumul).*(energie|module|stock)');
            $voltage = $has('\btensions?\b.{0,32}\b(?:additionnent|ajoutent|cumulent|somment|doubl\w*|multipliee par (?:2|deux))\b|\b(?:additionne|addition|somme|ajoute|cumule|double) (?:des |les |de la |la |deux )*(?:deux )?tensions?\b');
            return $sum || $voltage ? '' : 'Le total est correct. Expliquez ce que deviennent les deux tensions en série ou écrivez la somme des énergies.';
        case 15:
            $groups=['(?:vitesse|allure).{0,12}(?:elev|haut|rapid|grand|excess|fort)|(?:grande|haute|forte) vitesse|roul\w* (?:trop |plus )?(?:vite|rapid)|exces de vitesse|\bvitesse$|^vitesse (et|avec)',
            'acceler|conduite (?:sportive|agressive|brusque|nerveuse)','montee|denivele|cote\b|pente ascendante|montagne','froid|basse[s]? temperature|temperature[s]? (?:trop )?basse|hiver',
            'chauffage|chauffer','clim\b|climatisation','poids|chargement|surcharge|masse|lourd|charge (?:transportee|elevee|importante)|passagers|bagages',
            'vent (?:de face|contraire|frontal)|face au vent','sous gonfl|pneus?.*(?:mal gonfl|degonfl|peu gonfl|pas assez gonfl)|pression.*(?:basse|faible|insuffisante)','remorque|coffre de toit','embouteillage|bouchons'];
            return count(array_filter($groups,$has))>=2?'':'Citez deux causes distinctes en précisant ce qui augmente la consommation.';
        case 19:
            return $no && $has('perte|frott|chaleur|echauff|chauff|thermi|dissip|effet joule|frein\w* (?:mecanique|a disque)|rendement.*(?:inferieur|moins|pas|faible|limite)|(?:batterie|recharge).*(?:pleine|limit|satur|accepte)|limite.*(?:batterie|charge)')?'':'Répondez à la question et donnez une cause physique précise.';
        case 23:
            return $no && $has('generatr|generateur|couple|regen|prelev|converti|conversion|recuper|entrain|transfert|produi.*electri')
                && $has('faut|necessaire|besoin|sans|pas de|aucun|doit|absence|manque|ne .*pas|inacti|pas activ|si |uniquement|condition')
                && !$has('toutes les descentes rechargent|automatiquement oui')
                ?'':'Précisez si la pente suffit et expliquez le rôle de la machine électrique.';
    }
    return 'Question inconnue.';
}
function state(array $solved, array $passes):array {
    $counts = array_map(static fn($row) => count(array_intersect($row,$solved)), ROOMS);
    $level = 0;
    while ($level < count(ROOMS) && $counts[$level] >= REQUIRED && in_array($level,$passes,true)) ++$level;
    $ready = $level===count(ROOMS) && !array_diff(range(1,24),$solved);
    $finished = $ready && in_array(count(ROOMS),$passes,true);
    return ['ready'=>$ready,'finished'=>$finished,'solved'=>$solved,'rooms'=>ROOMS,'required'=>REQUIRED,'counts'=>$counts,'level'=>$level];
}
function allowed(array $state,int $room,int $q):bool {
    if ($room===count(ROOMS)) return $q===0 && $state['ready'];
    if (!isset(ROOMS[$room]) || $room > $state['level']) return false;
    return $q===0 ? $state['counts'][$room]>=REQUIRED : in_array($q,ROOMS[$room],true);
}
