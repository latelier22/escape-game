<?php
declare(strict_types=1);
namespace MissionEnergie;
use PDO;
use InvalidArgumentException;

// Le fichier brut n’est jamais écrit dans le répertoire web.
function quiz_text(mixed $value, int $limit, string $field): string {
    if (!is_string($value) || trim($value)==='' || mb_strlen($value)>$limit ||
        preg_match('/[\x00-\x08\x0b\x0c\x0e-\x1f]|<\/?[a-z][^>]*>|https?:\/\/|www\./iu',$value))
        throw new InvalidArgumentException("$field : texte simple requis, sans lien ni HTML ($limit caractères maximum).");
    return trim($value);
}
function quiz_data(mixed $raw):array {
    if (!is_array($raw)) throw new InvalidArgumentException('Le JSON doit contenir un objet.');
    $quiz=['titre'=>quiz_text($raw['titre']??null,90,'Titre'),'theme'=>quiz_text($raw['theme']??null,60,'Thème'),'questions'=>[]];
    $rows=$raw['questions']??null;
    if (!is_array($rows)||!array_is_list($rows)||count($rows)<1||count($rows)>20)
        throw new InvalidArgumentException('Prévoyez de 1 à 20 questions.');
    $seen=[];
    foreach($rows as $i=>$row){
        $label='Question '.($i+1);
        $text=quiz_text($row['texte']??null,450,$label);
        if(isset($seen[mb_strtolower($text)])) throw new InvalidArgumentException("$label : question en double.");
        $seen[mb_strtolower($text)]=true;
        $choices=$row['choix']??null;
        $correct=$row['reponse']??null;
        if(!is_array($choices)||!array_is_list($choices)||count($choices)!==4)
            throw new InvalidArgumentException("$label : quatre choix sont nécessaires.");
        $choices=array_map(static fn($v)=>quiz_text($v,220,"$label, choix"),$choices);
        if(count(array_unique(array_map('mb_strtolower',$choices)))!==4)
            throw new InvalidArgumentException("$label : proposez quatre choix différents.");
        if(!in_array($correct,['A','B','C','D'],true)) throw new InvalidArgumentException("$label : réponse attendue A, B, C ou D.");
        $quiz['questions'][]=['texte'=>$text,'choix'=>$choices,'reponse'=>$correct,
            'explication'=>quiz_text($row['explication']??null,500,"$label, explication")];
    }
    return $quiz;
}
function quiz_db(string $file):PDO{
    $db=new PDO('sqlite:'.$file,null,null,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
    $db->exec("PRAGMA busy_timeout=4000;
        CREATE TABLE IF NOT EXISTS quizzes(
        id INTEGER PRIMARY KEY AUTOINCREMENT, owner INTEGER NOT NULL, content TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'draft', tested INTEGER DEFAULT 0, created INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS final_results(player INTEGER PRIMARY KEY,score INTEGER NOT NULL,total INTEGER NOT NULL);
        CREATE TABLE IF NOT EXISTS scores(quiz INTEGER NOT NULL,player INTEGER NOT NULL,best INTEGER NOT NULL,PRIMARY KEY(quiz,player));");
    return $db;
}
function quiz_grade(array $questions,mixed $answers):array{
    if(!is_array($answers)||!array_is_list($answers)||count($answers)!==count($questions))
        throw new InvalidArgumentException('Répondez à toutes les questions.');
    $score=0;
    foreach($questions as $i=>$q){
        if(!in_array($answers[$i],['A','B','C','D'],true))throw new InvalidArgumentException('Choisissez une réponse par question.');
        if($answers[$i]===$q['reponse'])++$score;
    }
    return ['score'=>$score,'correction'=>$questions];
}
function student_author(int $id):bool{
    $user=get_userdata($id);
    return $user && in_array('eleve',$user->roles,true) && !atelier_snt_is_admin0($user);
}
// Le tirage signé reste stable si un autre défi est publié pendant la partie.
function final_signature(int $uid,array $picks):string{
    return hash_hmac('sha256',json_encode([$uid,$picks],JSON_THROW_ON_ERROR),wp_salt('nonce'));
}
function final_round(PDO $db,int $uid,array $in):array{
    $submit=$in['op']==='final-submit';
    if($submit){
        $picks=$in['picks']??null;
        if(!is_array($picks)||!$picks||!is_string($in['signature']??null)||
           !hash_equals(final_signature($uid,$picks),$in['signature']))
            throw new InvalidArgumentException('Tirage invalide. Relancez l’épreuve.');
    }else{
        $picks=[];
        foreach($db->query("SELECT id,owner FROM quizzes WHERE status='public'") as $row){
            if(student_author($row['owner']))$picks[]=[$row['id'],0];
        }
        if(!$picks)throw new InvalidArgumentException('Aucun défi élève publié pour le moment.');
        shuffle($picks);
    }
    $questions=[];
    $query=$db->prepare("SELECT content FROM quizzes WHERE id=? AND status='public'");
    foreach($picks as $i=>[$id,$index]){
        $query->execute([$id]);
        $content=$query->fetchColumn();
        if(!$content)throw new InvalidArgumentException('Un défi a été retiré. Revenez à la liste et relancez l’épreuve.');
        $quiz=json_decode($content,true,16,JSON_THROW_ON_ERROR);
        if(!$submit)$picks[$i][1]=$index=random_int(0,count($quiz['questions'])-1);
        $q=$quiz['questions'][$index];
        $q['source']=$quiz['titre'];
        if(!$submit)unset($q['reponse'],$q['explication']);
        $questions[]=$q;
    }
    if(!$submit)return ['quiz'=>['titre'=>'Épreuve finale','theme'=>'Tous les thèmes','questions'=>$questions],
        'picks'=>$picks,'signature'=>final_signature($uid,$picks),'draft'=>false];
    $result=quiz_grade($questions,$in['answers']??null);
    if(!empty($in['preview']))return $result;
    $db->prepare('INSERT OR REPLACE INTO final_results(player,score,total) VALUES(?,?,?)')
        ->execute([$uid,$result['score'],count($questions)]);
    return $result;
}
function quiz_run(PDO $db,int $uid,bool $admin,array $in):array{
    $op=$in['op']??'list';
    if(!empty($in['preview'])&&(!$admin||!in_array($op,['list','play','submit','final','final-submit'],true)))
        throw new InvalidArgumentException('Opération indisponible en test.');
    if(in_array($op,['final','final-submit'],true))return final_round($db,$uid,$in);
    if($op==='list'){
        $query=$db->prepare("SELECT q.*,s.best FROM quizzes q LEFT JOIN scores s ON s.quiz=q.id AND s.player=?
            WHERE q.status='public' OR (q.owner=? AND q.status IN ('draft','hidden')) ORDER BY q.id DESC");
        $query->execute([$uid,$uid]);$items=[];$count=0;
        foreach($query as $row){
            $quiz=json_decode($row['content'],true);
            if($row['status']==='public'&&student_author($row['owner']))++$count;
            $items[]=['id'=>$row['id'],'mine'=>$uid===$row['owner'],'titre'=>$quiz['titre'],'theme'=>$quiz['theme'],
                'n'=>count($quiz['questions']),'status'=>$row['status'],'tested'=>(bool)$row['tested'],'best'=>$row['best']];
        }
        $last=$db->prepare('SELECT score,total FROM final_results WHERE player=?');
        $last->execute([$uid]);
        return ['items'=>$items,'finalCount'=>$count,'lastFinal'=>$last->fetch()?:null];
    }
    if($op==='import'){
        $data=quiz_data($in['quiz']??null);
        $body=json_encode($data,JSON_THROW_ON_ERROR|JSON_UNESCAPED_UNICODE);
        $query=$db->prepare("SELECT id FROM quizzes WHERE owner=? AND content=? AND status IN ('draft','public')");
        $query->execute([$uid,$body]);
        if($query->fetchColumn())throw new InvalidArgumentException('Ce défi existe déjà dans votre liste.');
        $db->prepare('INSERT INTO quizzes(owner,content,created) VALUES(?,?,?)')->execute([$uid,$body,time()]);
        return ['id'=>(int)$db->lastInsertId()];
    }
    $id=$in['id']??null;
    if(!is_int($id))throw new InvalidArgumentException('Défi inconnu.');
    $query=$db->prepare('SELECT * FROM quizzes WHERE id=?');$query->execute([$id]);$row=$query->fetch();
    $mine=$row&&$row['owner']===$uid;
    if(!$row||($row['status']!=='public'&&!$mine)) throw new InvalidArgumentException('Défi indisponible.');
    if($op==='remove'&&$mine){
        $db->prepare("UPDATE quizzes SET status='deleted',content='{}' WHERE id=?")->execute([$id]);return ['ok'=>true];
    }
    if($row['status']==='hidden')throw new InvalidArgumentException('Ce défi est retiré.');
    if($op==='hide'&&$admin&&$row['status']==='public'){
        $db->prepare("UPDATE quizzes SET status='hidden' WHERE id=? AND status='public'")->execute([$id]);return ['ok'=>true];
    }
    if($op==='publish'&&$mine&&$row['status']==='draft'){
        if(!$row['tested'])throw new InvalidArgumentException('Terminez le test avant de publier.');
        $db->prepare("UPDATE quizzes SET status='public' WHERE id=? AND status='draft'")->execute([$id]);return ['ok'=>true];
    }
    $quiz=json_decode($row['content'],true,16,JSON_THROW_ON_ERROR);
    if($op==='play'){
        foreach($quiz['questions'] as &$q)unset($q['reponse'],$q['explication']);
        return ['quiz'=>$quiz,'draft'=>$row['status']==='draft'];
    }
    if($op==='submit'){
        $result=quiz_grade($quiz['questions'],$in['answers']??null);
        if(!empty($in['preview']))return $result;
        $score=$result['score'];
        if($row['status']==='draft'){
            $db->prepare("UPDATE quizzes SET tested=1 WHERE id=? AND status='draft'")->execute([$id]);
        }else{
            $db->prepare('INSERT INTO scores(quiz,player,best) VALUES(?,?,?) ON CONFLICT(quiz,player) DO UPDATE SET best=max(best,excluded.best)')->execute([$id,$uid,$score]);
        }
        return $result;
    }
    throw new InvalidArgumentException('Action indisponible.');
}
function quiz_api(string $method,string $action,bool $finished,string $file):void{
    $role=mail_role();
    if(!$role || (!$finished&&$role!=='admin'))wp_send_json(['error'=>'Franchissez la porte secrète avant de jouer aux défis.'],403);
    if(!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'',$action))wp_send_json(['error'=>'Session expirée. Rechargez la page.'],403);
    if($method!=='POST')wp_send_json(['error'=>'Méthode refusée.'],405);
    $raw=file_get_contents('php://input',false,null,0,131073);
    if(strlen($raw)>131072)wp_send_json(['error'=>'Fichier trop volumineux.'],413);
    try{
        $in=json_decode($raw,true,16,JSON_THROW_ON_ERROR);
        if(!is_array($in))throw new InvalidArgumentException('Format incorrect.');
        $out=quiz_run(quiz_db($file),get_current_user_id(),$role==='admin',$in);
    }catch(InvalidArgumentException $e){wp_send_json(['error'=>$e->getMessage()],400);}
    catch(\JsonException $e){wp_send_json(['error'=>'JSON illisible.'],400);}
    catch(\Throwable $e){error_log('Mission Energie : '.$e->getMessage());wp_send_json(['error'=>'Défis temporairement indisponibles.'],503);}
    wp_send_json($out);
}
