<?php
declare(strict_types=1);
namespace MissionEnergie;
use PDO;

const COURSES=[
'Énergie'=>[
'Découverte'=>[
'Quelle unité mesure une puissance ?|Watt|Joule|Volt|Heure|Pensez aux indications sur une lampe.',
'Quel dispositif stocke de l’énergie pour la nuit ?|Batterie|Interrupteur|Fil|Fusible|Il se recharge.',
'Quelle source alimente un panneau photovoltaïque ?|Rayonnement solaire|Vent|Courant marin|Charbon|Observez le ciel.',
'Quelle énergie augmente quand la cabine monte à vitesse constante ?|Potentielle de pesanteur|Cinétique|Nucléaire|Chimique du câble|La hauteur augmente.',
'Qu’est-ce qui entraîne la turbine du barrage ?|L’eau en mouvement|La lumière|La batterie|Le réseau Wi-Fi|Suivez la conduite.'],
'Intermédiaire'=>[
'Quelle tension donnent trois modules de 12 V en série ?|36 V|12 V|4 V|24 V|Additionnez les tensions.',
'Combien de temps 120 Wh alimentent-ils un relais de 20 W ?|6 h|2 h|12 h|24 h|Divisez énergie par puissance.',
'Un panneau fournit 150 W pendant 4 h. Quelle énergie produit-il ?|600 Wh|150 Wh|37,5 Wh|6 kWh|Multipliez la puissance par la durée.',
'Quelle énergie gagne une masse de 300 kg élevée de 5 m, avec g = 10 N/kg ?|15 kJ|150 J|15 J|1,5 kJ|Calculez m × g × h.',
'Quelle puissance utile donne une entrée de 80 kW à 75 % de rendement ?|60 kW|75 kW|20 kW|100 kW|Multipliez par 0,75.'],
'Avancé'=>[
'Deux branches en parallèle contiennent chacune trois modules de 12 V et 5 Ah en série. Énergie nominale totale ?|360 Wh|180 Wh|720 Wh|60 Wh|Comptez tous les modules.',
'Le relais demande 24 W. Avec 200 Wh et un convertisseur de rendement 90 %, quelle autonomie ?|7,5 h|8 h|9 h|6 h|Appliquez le rendement avant la division.',
'Un panneau de 2 m² reçoit 800 W/m² durant 3 h. Rendement 20 %. Production ?|0,96 kWh|4,8 kWh|0,32 kWh|9,6 kWh|Surface × éclairement × temps × rendement.',
'Monter 500 kg de 6 m demande quelle énergie électrique si le rendement vaut 75 % et g = 10 N/kg ?|40 kJ|30 kJ|22,5 kJ|45 kJ|Divisez le travail utile par le rendement.',
'Une turbine à 80 % entraîne un alternateur à 90 %. Pour 100 kW hydrauliques, quelle puissance électrique ?|72 kW|85 kW|70 kW|90 kW|Multipliez les deux rendements.']],
'Numérique'=>[
'Découverte'=>[
'Combien de valeurs distinctes peut prendre un bit ?|2|4|8|10|Il vaut zéro ou un.',
'Que relie un réseau informatique ?|Des équipements qui échangent des données|Des piles en série|Des engrenages|Des panneaux solaires|Le relais transporte des données.',
'Quel élément acquiert la température ?|Capteur|Écran|Moteur|Haut-parleur|On veut mesurer.',
'Quel élément convertit un ordre électrique en mouvement ?|Moteur|Thermomètre|Microphone|Clavier|Il entraîne la cabine.',
'Combien de bits contient un octet ?|8|2|10|16|Un demi-octet représente quatre bits.'],
'Intermédiaire'=>[
'Quelle est la valeur décimale du binaire 1010 ?|10|12|5|8|Les poids sont 8, 4, 2 et 1.',
'Combien de secondes pour transmettre 60 Mbit à 12 Mbit/s ?|5 s|12 s|0,2 s|48 s|Volume divisé par débit.',
'Combien de codes distincts sur 4 bits ?|16|8|4|32|Deux possibilités par bit.',
'La cabine monte si badge ET porte fermée. Badge vrai, porte fermée faux. Résultat ?|Faux|Vrai|Les deux|Indéterminé|Toutes les conditions doivent être vraies.',
'Une sonde produit 2 octets chaque seconde. Quel volume en une minute ?|120 octets|60 octets|30 octets|240 octets|Une minute dure 60 secondes.'],
'Avancé'=>[
'Un capteur code 0 à 5 V sur 256 niveaux de pas 5/256 V. Quel pas approximatif en mV ?|19,53 mV|1,95 mV|51,2 mV|195 mV|Convertissez en millivolts.',
'Temps de transfert de 9 Mo à 12 Mbit/s sans surcoût, préfixes décimaux ?|6 s|0,75 s|72 s|12 s|Convertissez les octets en bits.',
'Combien de bits au minimum pour 300 badges distincts ?|9|8|10|7|Cherchez la première puissance de 2 suffisante.',
'Un codeur donne 120 impulsions par tour. Il émet 600 impulsions en 2 s. Vitesse ?|150 tr/min|300 tr/min|5 tr/min|60 tr/min|Calculez les tours par seconde puis multipliez par 60.',
'Quatre sondes à 50 mesures/s produisent chacune 16 bits par mesure. Débit brut ?|3 200 bit/s|800 bit/s|400 bit/s|6 400 bit/s|Nombre de sondes × fréquence × taille.']]
];
function class_question(array $s,int $step):array{
    if(isset($s['pack'])){
        $row=$s['pack'][$step-1];
        $answer=$row['answer'];
        unset($row['answer'],$row['why']);
        $row['title']='Niveau '.$step.'/5 · '.['Repérer','Comprendre','Appliquer','Analyser','Synthèse'][$step-1];
        return [$row,$answer];
    }
    [$question,$right,$b,$c,$d,$hint]=explode('|',COURSES[$s['theme']][$s['difficulty']][$step-1]);
    $choices=[$b,$c,$d];
    $i=hexdec(substr(hash_hmac('sha256',$s['id'].'-'.$step,wp_salt('nonce')),0,4))%4;
    array_splice($choices,$i,0,[$right]);
    return [compact('question','choices','hint'),'ABCD'[$i]];
}
function world_api(string $method,string $action,string $file,?array $roster=null):void{
    $role=mail_role();$admin=$role==='admin';$uid=get_current_user_id();
    $deny=static fn()=>wp_send_json(['error'=>'Session inaccessible. Revenez à la liste.'],403);
    $bad=static fn()=>wp_send_json(['error'=>'Vérifiez les paramètres du salon.'],400);
    if(!$role||!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'',$action))$deny();
    if($method!=='POST')$bad();
    $in=isset($_FILES['file'])?['op'=>'extract']:json_decode(file_get_contents('php://input',false,null,0,$admin?300001:16385),true);
    $op=$in['op']??'';
    $db=new PDO('sqlite:'.$file,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
    $db->exec("PRAGMA busy_timeout=3000;
    CREATE TABLE IF NOT EXISTS packs(id INTEGER PRIMARY KEY,theme TEXT,level TEXT,body TEXT);
    CREATE TABLE IF NOT EXISTS assignments(sid INTEGER PRIMARY KEY,pack INTEGER);
    CREATE TABLE IF NOT EXISTS rooms(id INTEGER PRIMARY KEY,class_id INTEGER,label TEXT,theme TEXT,difficulty TEXT,active INTEGER DEFAULT 1);
    CREATE TABLE IF NOT EXISTS members(sid INTEGER,uid INTEGER,PRIMARY KEY(sid,uid));
    CREATE TABLE IF NOT EXISTS progress(sid INTEGER,uid INTEGER,stage INTEGER,PRIMARY KEY(sid,uid));
    CREATE TABLE IF NOT EXISTS online(uid INTEGER PRIMARY KEY,sid INTEGER,scene INTEGER,x REAL,y REAL,z REAL,avatar INTEGER,nick TEXT,seen INTEGER);");
    $run=static function($sql,...$v)use($db){$q=$db->prepare($sql);$q->execute($v);return $q;};
    if(in_array($op,['extract','generate','savePack','readPack'],true)){
        if(!$admin)$deny();
        require_once __DIR__.'/workshop.php';
        workshop($in,$run);
    }
    if($op==='list'){
        $rooms=$run("SELECT r.*,(SELECT COUNT(*) FROM online WHERE sid=r.id AND seen>?) AS online FROM rooms r WHERE active=1 ".($admin?'':'AND id IN (SELECT sid FROM members WHERE uid='.$uid.')').' ORDER BY id DESC',time()-10)->fetchAll();
        if($admin)foreach($rooms as &$room)$room['members']=$run('SELECT uid FROM members WHERE sid=?',$room['id'])->fetchAll(PDO::FETCH_COLUMN);
        wp_send_json(['rooms'=>$rooms,'packs'=>$admin?$db->query('SELECT id,theme,level FROM packs ORDER BY id DESC')->fetchAll():[],'contacts'=>$admin?($roster??mail_contacts()):[],'avatar'=>(int)get_user_meta($uid,'_mission_avatar_v1',true),'courses'=>array_map('array_keys',COURSES)]);
    }
    if($op==='avatar'){
        $a=$in['avatar']??null;if(!is_int($a)||$a<0||$a>5)$bad();
        update_user_meta($uid,'_mission_avatar_v1',$a);wp_send_json(['ok'=>true]);
    }
    $id=(int)($in['id']??0);
    if($op==='create'||$op==='edit'){
        if(!$admin)$deny();
        $contacts=array_column($roster??mail_contacts(),null,'id');
        $label=null;
        foreach($contacts as $person)if($person['classId']===($in['classId']??null)&&$person['classId'])$label=$person['group'];
        $ids=$in['members']??[];
        $packId=(int)($in['pack']??0);
        if($op==='create'&&$packId){
            $pack=$run('SELECT theme,level FROM packs WHERE id=?',$packId)->fetch();
            if(!$pack)$bad();
            $in['theme']=$pack['theme'];
            $in['difficulty']=$pack['level'].' · Progressif';
        }
        if(!$label||!is_array($ids)||!$ids||($op==='create'&&!$packId&&!isset(COURSES[$in['theme']??''][$in['difficulty']??''])))$bad();
        foreach($ids as $n)if(!is_int($n)||!isset($contacts[$n]))$bad();
        $db->exec('BEGIN IMMEDIATE');
        if($op==='create'){
            $run('INSERT INTO rooms(class_id,label,theme,difficulty) VALUES(?,?,?,?)',$in['classId'],$label,$in['theme'],$in['difficulty']);
            $id=(int)$db->lastInsertId();
            if($packId)$run('INSERT INTO assignments VALUES(?,?)',$id,$packId);
        }else{
            if(!$run('SELECT id FROM rooms WHERE id=? AND active=1',$id)->fetch()){$db->exec('ROLLBACK');$deny();}
            $run('DELETE FROM members WHERE sid=?',$id);
            $run('DELETE FROM online WHERE sid=?',$id);
        }
        foreach(array_unique($ids) as $n)$run('INSERT INTO members VALUES(?,?)',$id,$n);
        $db->exec('COMMIT');wp_send_json(['ok'=>true]);
    }
    if($op==='close'){
        if(!$admin)$deny();
        $run('UPDATE rooms SET active=0 WHERE id=?',$id);
        $run('DELETE FROM online WHERE sid=?',$id);wp_send_json(['ok'=>true]);
    }
    $s=$run('SELECT * FROM rooms WHERE id=? AND active=1',$id)->fetch();
    if(!$s||(!$admin&&!$run('SELECT uid FROM members WHERE sid=? AND uid=?',$id,$uid)->fetch()))$deny();
    $stage=(int)$run('SELECT stage FROM progress WHERE sid=? AND uid=?',$id,$uid)->fetchColumn();
    if($op==='join'||$op==='answer'){
        $body=$run('SELECT body FROM packs JOIN assignments ON assignments.pack=packs.id WHERE sid=?',$id)->fetchColumn();
        if($body)$s['pack']=json_decode($body,true);
    }
    if($op==='join')wp_send_json(['stage'=>$stage,'slot'=>$uid%6,'questions'=>array_map(fn($n)=>class_question($s,$n)[0],range(1,5))]);
    if($op==='answer'){
        $n=$in['step']??null;
        if(!is_int($n)||$n<0||$n>5||$n>$stage)$bad();
        if(($in['answer']??null)!==($n?class_question($s,$n)[1]:'lamp'))wp_send_json(['error'=>'Réponse incorrecte. Consultez l’indice.'],422);
        $run('INSERT INTO progress VALUES(?,?,?) ON CONFLICT(sid,uid) DO UPDATE SET stage=max(stage,excluded.stage)',$id,$uid,$n+1);
        wp_send_json(['stage'=>max($stage,$n+1)]);
    }
    if($op!=='pulse')$bad();
    $scene=$in['scene']??0;
    if(!in_array($scene,[1,2],true)||($scene===2&&$stage<3))$bad();
    foreach(['x','y','z'] as $k)if(!is_numeric($in[$k]??null)||abs((float)$in[$k])>100)$bad();
    $nick=$admin?'Prof':mb_substr(explode(' ',trim(wp_get_current_user()->display_name))[0],0,18);
    $run('INSERT OR REPLACE INTO online VALUES(?,?,?,?,?,?,?,?,?)',$uid,$id,$scene,$in['x'],$in['y'],$in['z'],(int)get_user_meta($uid,'_mission_avatar_v1',true),$nick,time());
    wp_send_json(['players'=>$run('SELECT uid,x,y,z,avatar,nick FROM online WHERE sid=? AND scene=? AND uid<>? AND seen>?',$id,$scene,$uid,time()-10)->fetchAll()]);
}
