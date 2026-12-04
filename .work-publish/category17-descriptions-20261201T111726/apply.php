<?php
// Only two description fields are updated; all other fields are compared before commit.
$root='C:/xampp/htdocs/prestashop8';
$config=(require $root.'/app/config/parameters.php')['parameters'];
if(!in_array($config['database_host'],['localhost','127.0.0.1'],true))throw new Exception('Nonlocal database');
$prefix=$config['database_prefix'];
if(!preg_match('/^[a-zA-Z0-9_]+$/',$prefix))throw new Exception('Invalid prefix');
$db=new PDO('mysql:host='.$config['database_host'].';dbname='.$config['database_name'].';charset=utf8mb4',$config['database_user'],$config['database_password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
$shop=$db->query("SELECT domain,physical_uri FROM {$prefix}shop_url WHERE id_shop=1 AND main=1")->fetch();
if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$file=$root.'/produkty/generated/category17-descriptions-20261201T111726/tough-dog-opisy-pl-en.csv';
if(hash_file('sha256',$file)!=='b7da1b1939e117d9aa6e8303ba468aae2fcd0d19b1c11f891ad0bc59bccdcaf0')throw new Exception('Generated CSV changed');
$handle=fopen($file,'rb');$header=fgetcsv($handle,0,';','"','');$header[0]=preg_replace('/^\xEF\xBB\xBF/','',$header[0]);$rows=[];
while(($r=fgetcsv($handle,0,';','"',''))!==false){$row=array_combine($header,$r);if(isset($rows[$row['reference']]))throw new Exception('Duplicate reference');$rows[$row['reference']]=$row;}
fclose($handle);if(count($rows)!==52)throw new Exception('Unexpected count');
$categoryRows=$db->query("SELECT p.reference FROM {$prefix}category_product cp JOIN {$prefix}product p ON p.id_product=cp.id_product WHERE cp.id_category=17")->fetchAll(PDO::FETCH_COLUMN);$expectedRefs=array_keys($rows);sort($categoryRows);sort($expectedRefs);if($categoryRows!==$expectedRefs)throw new Exception('Category changed');
$mapping=json_decode(file_get_contents('C:/Users/ZMIEN NAZWE 1/Desktop/Strony www/jusndesign/.work-publish/suspension-import-state.json'),true)['products'];
$languages=$db->query("SELECT id_lang,iso_code FROM {$prefix}lang WHERE iso_code IN ('pl','en')")->fetchAll();
if(count($languages)!==2)throw new Exception('Missing languages');
$find=$db->prepare("SELECT * FROM {$prefix}product WHERE reference=?");$before=[];
foreach($rows as $ref=>$r){
 $find->execute([$ref]);$p=$find->fetchAll();if(count($p)!==1||(int)$p[0]['id_product']!==$mapping[$ref])throw new Exception('Mapping mismatch '.$ref);
 $id=(int)$p[0]['id_product'];$ps=$db->query("SELECT * FROM {$prefix}product_shop WHERE id_product=$id AND id_shop=1")->fetch();
 if(!$ps)throw new Exception('Missing shop product');
 $pl=$db->query("SELECT * FROM {$prefix}product_lang WHERE id_product=$id AND id_shop=1 ORDER BY id_lang")->fetchAll();
 foreach($languages as $l){if(count(array_filter($pl,fn($v)=>$v['id_lang']==$l['id_lang']))!==1)throw new Exception('Missing translation');foreach(['opis_krotki_','opis_pelny_'] as $col)if(empty($r[$col.$l['iso_code']]))throw new Exception('Empty content');}
 $before[$ref]=['product'=>$p[0],'shop'=>$ps,'translations'=>$pl];
}
echo 'PREFLIGHT: 52 references, PL and EN mapped to local products'.PHP_EOL;
if(!in_array('--apply',$argv,true))exit;
$dir='C:/Users/ZMIEN NAZWE 1/Desktop/Strony www/jusndesign/.work-publish/description-apply-'.date('Ymd-His');if(!mkdir($dir,0700))throw new Exception('Directory failed');
function saveJson($name,$data){global $dir;$text=json_encode($data,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);if(file_put_contents($dir.'/'.$name,$text)===false)throw new Exception('Write failed');}
saveJson('before.json',$before);copy($file,$dir.'/approved-descriptions.csv');
$db->beginTransaction();
try{
 $update=$db->prepare("UPDATE {$prefix}product_lang SET description_short=?, description=? WHERE id_product=? AND id_shop=1 AND id_lang=?");
 foreach($rows as $ref=>$r){$id=$mapping[$ref];
  $locked=$db->query("SELECT * FROM {$prefix}product_lang WHERE id_product=$id AND id_shop=1 ORDER BY id_lang FOR UPDATE")->fetchAll();
  if($locked!==$before[$ref]['translations'])throw new Exception('Concurrent change '.$ref);
  foreach($languages as $l){$iso=$l['iso_code'];$update->execute([$r['opis_krotki_'.$iso],$r['opis_pelny_'.$iso],$id,$l['id_lang']]);}
 }
 foreach($rows as $ref=>$r){$id=$mapping[$ref];
  $actual=$db->query("SELECT * FROM {$prefix}product_lang WHERE id_product=$id AND id_shop=1 ORDER BY id_lang")->fetchAll();
  foreach($actual as $j=>$a){$iso=null;foreach($languages as $l)if($l['id_lang']==$a['id_lang'])$iso=$l['iso_code'];$expected=$before[$ref]['translations'][$j];if($iso){$expected['description_short']=$r['opis_krotki_'.$iso];$expected['description']=$r['opis_pelny_'.$iso];}if($a!==$expected)throw new Exception('Translation mismatch '.$ref);}
  if($db->query("SELECT * FROM {$prefix}product WHERE id_product=$id")->fetch()!==$before[$ref]['product']||$db->query("SELECT * FROM {$prefix}product_shop WHERE id_product=$id AND id_shop=1")->fetch()!==$before[$ref]['shop'])throw new Exception('Unexpected product field change');
 }
 $db->commit();
}catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
// Fresh read after commit, with local identifiers and all original fields.
$after=[];foreach($rows as $ref=>$r){$id=$mapping[$ref];$after[$ref]=['product'=>$db->query("SELECT * FROM {$prefix}product WHERE id_product=$id")->fetch(),'shop'=>$db->query("SELECT * FROM {$prefix}product_shop WHERE id_product=$id AND id_shop=1")->fetch(),'translations'=>$db->query("SELECT * FROM {$prefix}product_lang WHERE id_product=$id AND id_shop=1 ORDER BY id_lang")->fetchAll()];}
saveJson('actual.json',$after);saveJson('result.json',['products'=>52,'translations'=>104,'fields_per_translation'=>2,'target'=>'http://localhost/prestashop8/','languages'=>$languages,'source_csv_sha256'=>hash_file('sha256',$file),'directory'=>$dir,'committed'=>true]);
echo json_encode(['products'=>52,'translations'=>104,'directory'=>$dir,'committed'=>true],JSON_UNESCAPED_SLASHES).PHP_EOL;
