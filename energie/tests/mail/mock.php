<?php
if(PHP_SAPI!=='cli-server'||!getenv('TEST_DB'))exit;
require __DIR__.'/../../server/messages.php';
class MemoryDB {
 public $last_error='';
 public $db;
 function __construct(){
 $this->db=new PDO('sqlite:'.getenv('TEST_DB'));
 $this->db->exec("CREATE TABLE IF NOT EXISTS notes(id INTEGER PRIMARY KEY, batch_id TEXT, class_id INTEGER, sender INTEGER, target_student INTEGER, target_teacher INTEGER, body TEXT, created TEXT, important INT DEFAULT 0, link TEXT DEFAULT '');CREATE TABLE IF NOT EXISTS meta(uid INT, k TEXT, val TEXT, PRIMARY KEY(uid,k))");
 }
 function query($sql){return $this->db->exec($sql==='START TRANSACTION'?'BEGIN':$sql);}
 function prepare($sql,...$nums){return sprintf($sql,...$nums);}
 function get_results($sql){return $this->db->query($sql)->fetchAll(PDO::FETCH_OBJ);}
 function get_var($sql){return $this->db->query($sql)->fetchColumn();}
 function insert($table,$args){return $this->db->prepare("INSERT INTO notes(".implode(',',array_keys($args)).") VALUES(".implode(',',array_fill(0,count($args),'?')).")")->execute(array_values($args));}
}
$wpdb=new MemoryDB();
function wp_send_json($data,$status=200){http_response_code($status);header('Content-Type: application/json');echo json_encode($data);exit;}
function get_current_user_id(){return (int)($_SERVER['HTTP_X_FAKE']??0);}
function wp_salt($scheme){return "test-only";}
function get_userdata($id){if(!in_array($id,[1,2,3,4]))return false;return (object)['ID'=>$id,'display_name'=>['','Prof','Alice','Benoît','Autre'][$id],'user_login'=>$id===1?'admin0':'demo'.$id,'roles'=>[$id===1?'administrator':($id===4?'professeur':'eleve')]];}
function wp_get_current_user(){return get_userdata(get_current_user_id());}
function get_user_by($k,$v){return get_userdata(1);}
function get_users($p){return [get_userdata(2),get_userdata(3)];}
function atelier_snt_is_admin0($user){return $user->ID===1;}
function atelier_web_class_messages_table(){return 'notes';}
function atelier_web_student_class($id){return (object)['id'=>10];}
function wp_verify_nonce($n,$a){return $n==='abc';}
function get_user_meta($id,$key,$single){global $wpdb;$q=$wpdb->db->prepare('SELECT val FROM meta WHERE uid=? AND k=?');$q->execute([$id,$key]);return $q->fetchColumn();}
function update_user_meta($id,$key,$v){global $wpdb;$wpdb->db->prepare('INSERT OR REPLACE INTO meta VALUES (?,?,?)')->execute([$id,$key,$v]);}
function sanitize_textarea_field($v){return strip_tags($v);}
function wp_generate_uuid4(){return bin2hex(random_bytes(6));}
function current_time($f,$g){return gmdate('Y-m-d H:i:s');}
if(($_GET['api']??'')==='messages')MissionEnergie\mail_api($_SERVER['REQUEST_METHOD'],'test');
require __DIR__.'/../../server/rules.php';
if(($_GET['api']??'')==='1'&&isset($_GET['preview'])){
 if(MissionEnergie\mail_role()!=='admin'||$_SERVER['HTTP_X_WP_NONCE']!=='abc')wp_send_json([],403);
 $in=json_decode(file_get_contents('php://input'),true);
 wp_send_json(MissionEnergie\preview_move($in,$in['room'],$in['q'],$in['answer']));
}
if(($_GET['api']??'')==='sessions'){
 require __DIR__.'/../../server/sessions.php';
 $roster=MissionEnergie\mail_contacts();
 foreach($roster as &$c){$c['classId']=10;$c['group']='STI2D';}
 MissionEnergie\world_api($_SERVER['REQUEST_METHOD'],'test',getenv('TEST_DB'),$roster);
}
$won=isset($_SERVER['HTTP_X_WIN']);
if(($_GET['api']??'')==='blackout'){
 require __DIR__.'/../../server/blackout.php';
 MissionEnergie\blackout_api($_SERVER['REQUEST_METHOD'],'test',$won);
}
if(($_GET['api']??'')==='challenges'){
 require __DIR__.'/../../server/challenges.php';
 MissionEnergie\quiz_api($_SERVER['REQUEST_METHOD'],'test',$won,getenv('TEST_DB'));
}
if($won&&isset($_GET['api']))wp_send_json(['mailRole'=>'student','level'=>4,'finished'=>true,'ready'=>true,'counts'=>[6,6,6,6],'rooms'=>[],'solved'=>range(1,24),'name'=>'Alice','logout'=>'./','nonce'=>'abc']);
if(isset($_GET['api']))wp_send_json(['mailRole'=>MissionEnergie\mail_role(),'level'=>0,'counts'=>[0,0,0,0],'required'=>4,'rooms'=>MissionEnergie\ROOMS,'solved'=>[],'name'=>wp_get_current_user()->display_name,'logout'=>'./','nonce'=>'abc']);
$path=basename(parse_url($_SERVER['REQUEST_URI'],PHP_URL_PATH));
if(preg_match('/^index-[a-zA-Z0-9_-]+\.(js|css)$/',$path)){
 header('Content-Type: '.(str_ends_with($path,'.js')?'application/javascript':'text/css'));
 readfile(__DIR__.'/../../../dist-energie/assets/'.$path);
}else readfile(__DIR__.'/../../../dist-energie/index.html');

function atelier_web_ai_course_text_query($prompt){
 if(!str_contains($prompt,'fiche de géographie'))throw new Exception('Support manquant');
 $questions=[];
 foreach(['Italie','Espagne','Portugal','France','Belgique'] as $i=>$pays){
 $questions[]=['question'=>"Quelle est la capitale de ce pays, $pays ?",'choices'=>[['Rome','Madrid','Lisbonne','Paris','Bruxelles'][$i],'Amiens','Lyon','Lille'],'answer'=>'A','hint'=>'Cherchez sur la carte.','why'=>'Voir la fiche.'];
 }
 return json_encode(compact('questions'));
}
function atelier_web_ai_extract_course_json($text){return $text;}
