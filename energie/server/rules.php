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
const CHOICES = [
    1=>'B', 2=>'D', 3=>'C', 4=>'A',
    5=>'C', 6=>'A', 7=>'D', 8=>'B',
    9=>'D', 10=>'B', 11=>'B', 12=>'D',
    13=>'A', 14=>'C', 15=>'A', 16=>'C',
    17=>'B', 18=>'D', 19=>'C', 20=>'D',
    21=>'C', 22=>'A', 23=>'B', 24=>'A',
];
function validate(int $q,string $answer): string {
    if (!isset(CHOICES[$q])) return 'Question inconnue.';
    if (!in_array($answer,['A','B','C','D'],true)) return 'Rechargez le jeu pour afficher les quatre choix.';
    return $answer===CHOICES[$q]?'':'Ce choix ne convient pas. Relisez la question ou consultez l’indice.';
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

// Simule uniquement les passages du navigateur admin, sans écrire sur WP0.
function preview_move(array $input,int $room,int $q,string $answer):array{
    $solved=array_values(array_intersect(range(1,24),$input['solved']??[]));
    $level=max(0,min(4,(int)($input['level']??0)));
    $passes=array_slice(range(0,3),0,$level);
    if(!allowed(state($solved,$passes),$room,$q))return ['error'=>'Étape de test verrouillée.'];
    $error=$q===0?'':validate($q,$answer);
    if(!$error){
        if($q===0)$passes[]=$room;
        elseif(!in_array($q,$solved,true))$solved[]=$q;
    }
    return state($solved,$passes)+['error'=>$error];
}
