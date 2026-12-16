import os,tempfile,subprocess,json,sqlite3,time
with tempfile.TemporaryDirectory() as d:
 env=dict(os.environ,SNT_DATA_DIR=d)
 def api(player='a',body=None,token=''):
  code="""class InputStream {
    public $context; private $text;
    function stream_open($a,$b,$c,&$d){$this->text=getenv('BODY');return true;}
    function stream_read($n){$s=substr($this->text,0,$n);$this->text=substr($this->text,$n);return $s;}
    function stream_eof(){return $this->text==='';}
    function stream_stat(){return [];}
  }
  stream_wrapper_unregister('php');stream_wrapper_register('php','InputStream');
  session_save_path(getenv('SNT_DATA_DIR'));
  if(file_exists(getenv('PLAYER')))session_id(file_get_contents(getenv('PLAYER')));
  register_shutdown_function(function(){file_put_contents(getenv('PLAYER'),session_id());fwrite(STDERR,(string)http_response_code());});
  $_SERVER['REQUEST_METHOD']=getenv('METHOD');$_SERVER['HTTP_X_CSRF_TOKEN']=getenv('TOKEN');
  require 'server/api.php';"""
  r=subprocess.run(['php','-r',code],env=dict(env,PLAYER=d+'/'+player,METHOD='POST' if body else 'GET',BODY=json.dumps(body),TOKEN=token),capture_output=True,check=True)
  return int(r.stderr),json.loads(r.stdout)
 a=api()[1]; t=a['csrf']; assert a['solved']==[]
 assert api(body={'id':'dns','answer':'dns'})[0]==403
 def post(id,s):return api(body=dict(id=id,answer=s),token=t)
 assert not post('dns','incorrect')[1]['correct']
 assert post('dns','dns')[0]==429
 ids=[o['id'] for f in ('mission','mission-web','mission-abysses','mission-orbite') for o in json.load(open('public/'+f+'.json'))['objects']]
 assert len(set(ids))==len(ids)==14
 for i,s in zip(ids+['dns'],['460',' DNS ','32','<h1>','href','color','.indice','padding','latitude','ouest','300','480000','bleu','24','dns']):
  if i in ['energie','web-title','abysses-0']:
   time.sleep(.65); assert post({'energie':'web-title','web-title':'abysses-0','abysses-0':'orbite-0'}[i],s)[0]==403
  time.sleep(.65); assert post(i,s)[1]['correct']
 assert sorted(api()[1]['solved'])==sorted(ids)
 assert api('b')[1]['solved']==[]
 assert sqlite3.connect(d+'/progress.sqlite').execute('pragma integrity_check').fetchone()==('ok',)
 print('OK 14 puzzles, CSRF, wrong answer, throttle, persistence, duplicate, session isolation, integrity')
