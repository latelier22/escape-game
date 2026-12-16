<?php
declare(strict_types=1);
namespace MissionEnergie;

// Les messages individuels utilisent les mêmes colonnes que l’Atelier Web.
// Aucune annonce de classe ne doit entrer dans un fil privé.
function mail_role(): ?string {
    if (!function_exists('atelier_web_class_messages_table') || !function_exists('atelier_snt_is_admin0')) return null;
    if (atelier_snt_is_admin0(wp_get_current_user())) return 'admin';
    return in_array('eleve', wp_get_current_user()->roles, true) ? 'student' : null;
}

function mail_contacts(): array {
    global $wpdb;
    $classes = [];
    if (class_exists('SCE\Store')) {
        $roster = \SCE\Store::table('students');
        $groups = \SCE\Store::table('classes');
        foreach ($wpdb->get_results("SELECT s.wp_user_id, c.id, c.label FROM {$roster} s JOIN {$groups} c ON c.id=s.class_id
            WHERE s.active=1 AND s.roster_status='active' AND c.active=1") as $row) {
            $classes[(int)$row->wp_user_id] = $row;
        }
    }
    $contacts = [];
    foreach (get_users(['role'=>'eleve','fields'=>['ID','display_name','user_login'],'orderby'=>'display_name']) as $student) {
        $id = (int)$student->ID;
        $contacts[] = ['id'=>$id,'name'=>$student->display_name,'login'=>$student->user_login,'group'=>$classes[$id]->label??'','classId'=>(int)($classes[$id]->id??0)];
    }
    return $contacts;
}

function mail_api(string $method, string $action): void {
    global $wpdb;
    $role = mail_role();
    $teacher = get_user_by('login','admin0');
    if (!$role || !atelier_snt_is_admin0($teacher)) wp_send_json(['error'=>'Messagerie indisponible.'],403);
    if (!wp_verify_nonce($_SERVER['HTTP_X_WP_NONCE']??'', $action)) wp_send_json(['error'=>'Session expirée. Rechargez la page.'],403);
    $me = get_current_user_id();
    $admin = (int)$teacher->ID;
    $is_admin = $role === 'admin';
    $student = filter_var($_GET['student']??0,FILTER_VALIDATE_INT,['options'=>['min_range'=>0]]);
    if ($student===false || (!$is_admin && $student!==0)) wp_send_json(['error'=>'Destinataire interdit.'],403);
    if (!$is_admin) $student=$me;
    if ($student && ($student===$admin || !in_array('eleve',get_userdata($student)->roles??[],true)))
        wp_send_json(['error'=>'Cet élève n’est pas disponible.'],403);

    $table = atelier_web_class_messages_table();
    $scope = $wpdb->prepare("target_student IS NOT NULL AND
        ((sender=%d AND target_teacher IS NULL) OR (sender=target_student AND target_teacher=%d))",$admin,$admin);
    $thread = $scope.$wpdb->prepare(" AND target_student=%d",$student);
    $seenKey = '_mission_energie_seen_'.$student;

    if ($method==='POST') {
        $all=isset($_GET['broadcast']);
        if ($all && (!$is_admin || $student)) wp_send_json(['error'=>'Envoi collectif interdit.'],403);
        if (!$student && !$all) wp_send_json(['error'=>'Sélectionnez un élève.'],400);
        $input = json_decode(file_get_contents('php://input',false,null,0,16385),true);
        if (!is_array($input)) wp_send_json(['error'=>'Requête invalide.'],400);
        if (isset($input['seen'])) {
            $seen=$input['seen'];
            if (!is_int($seen) || !$wpdb->get_var($wpdb->prepare("SELECT id FROM {$table} WHERE {$thread} AND id=%d AND sender<>%d",$seen,$me)))
                wp_send_json(['error'=>'Message introuvable.'],404);
            if ($seen>(int)get_user_meta($me,$seenKey,true)) update_user_meta($me,$seenKey,$seen);
            wp_send_json(['ok'=>true]);
        }
        $body=is_string($input['body']??null)?trim(sanitize_textarea_field($input['body'])):'';
        if ($body==='' || mb_strlen($body)>2000) wp_send_json(['error'=>'Écrivez un message de 1 à 2 000 caractères.'],400);
        if ($all) {
            $contacts=mail_contacts();
            if (!$contacts || ($input['confirm']??null)!==count($contacts))
                wp_send_json(['error'=>'La liste a changé. Rouvrez la messagerie et confirmez les destinataires.'],409);
            $batch=wp_generate_uuid4();
            $now=current_time('mysql',true);
            if ($wpdb->query('START TRANSACTION')===false)
                wp_send_json(['error'=>'Envoi indisponible.'],503);
            foreach ($contacts as $recipient) {
                $saved=$wpdb->insert($table,[
                    'batch_id'=>$batch,'class_id'=>$recipient['classId'],'sender'=>$admin,
                    'target_student'=>$recipient['id'],'target_teacher'=>null,'body'=>$body,'created'=>$now,
                ]);
                if (!$saved) {
                    $wpdb->query('ROLLBACK');
                    wp_send_json(['error'=>'Envoi annulé. Aucun message transmis.'],503);
                }
            }
            if ($wpdb->query('COMMIT')===false) wp_send_json(['error'=>'Envoi à vérifier dans les conversations.'],503);
            wp_send_json(['ok'=>true,'sent'=>count($contacts)]);
        }
        $class=atelier_web_student_class($student);
        $saved=$wpdb->insert($table,[
            'batch_id'=>wp_generate_uuid4(),'class_id'=>(int)($class->id??0),
            'sender'=>$me,'target_student'=>$student,'target_teacher'=>$is_admin?null:$admin,
            'body'=>$body,'created'=>current_time('mysql',true),
        ]);
        if (!$saved) wp_send_json(['error'=>'Envoi impossible. Votre brouillon est conservé.'],503);
        wp_send_json(['ok'=>true]);
    }
    if ($method!=='GET') wp_send_json(['error'=>'Méthode refusée.'],405);
    $filter=$is_admin?$scope:$thread;
    $stats=$wpdb->get_results($wpdb->prepare("SELECT target_student AS student, MAX(id) AS latest,
        MAX(CASE WHEN sender<>%d THEN id ELSE 0 END) AS incoming FROM {$table}
        WHERE {$filter} GROUP BY target_student",$me));
    if ($wpdb->last_error) wp_send_json(['error'=>'Lecture impossible.'],503);
    $latest=[];$unread=[];
    foreach ($stats as $stat) {
        $id=(int)$stat->student;
        $latest[$id]=(int)$stat->latest;
        if ((int)$stat->incoming>(int)get_user_meta($me,'_mission_energie_seen_'.$id,true)) $unread[]=$id;
    }
    $result=['unread'=>$unread,'latest'=>$latest];
    if ($is_admin && isset($_GET['contacts'])) $result['contacts']=mail_contacts();
    if ($student && isset($_GET['thread'])) {
        $rows=$wpdb->get_results("SELECT id,sender,body,created,important,link FROM {$table}
            WHERE {$thread} ORDER BY id DESC LIMIT 100");
        if ($wpdb->last_error) wp_send_json(['error'=>'Lecture impossible.'],503);
        $result['messages']=array_map(static function($row)use($me){
            $link=(string)$row->link;
            return ['id'=>(int)$row->id,'mine'=>(int)$row->sender===$me,'body'=>$row->body,
                'time'=>str_replace(' ','T',$row->created).'Z','important'=>(bool)$row->important,
                'link'=>preg_match('~^https?://~i',$link)?$link:''];
        },array_reverse($rows));
    }
    wp_send_json($result);
}
