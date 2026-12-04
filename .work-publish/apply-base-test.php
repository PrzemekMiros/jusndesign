<?php
$root='C:/xampp/htdocs/prestashop8';$cfg=(require $root.'/app/config/parameters.php')['parameters'];
if(!in_array($cfg['database_host'],['localhost','127.0.0.1'],true))throw new Exception('Nonlocal');
$prefix=$cfg['database_prefix'];if(!preg_match('/^[a-zA-Z0-9_]+$/',$prefix))throw new Exception('Prefix');
$db=new PDO('mysql:host='.$cfg['database_host'].';dbname='.$cfg['database_name'].';charset=utf8mb4',$cfg['database_user'],$cfg['database_password'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION,PDO::ATTR_DEFAULT_FETCH_MODE=>PDO::FETCH_ASSOC]);
$shop=$db->query("SELECT domain,physical_uri FROM {$prefix}shop_url WHERE id_shop=1 AND main=1")->fetch();if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$q=$db->prepare("SELECT p.id_product,pl.* FROM {$prefix}product p JOIN {$prefix}product_lang pl ON pl.id_product=p.id_product AND pl.id_shop=1 JOIN {$prefix}lang l ON l.id_lang=pl.id_lang AND l.iso_code='pl' WHERE p.reference=?");$q->execute(['OREDK0-1']);$rows=$q->fetchAll();if(count($rows)!==1)throw new Exception('Product mapping ambiguous or absent');$before=$rows[0];
$h=fopen(__DIR__.'/base-test-OREDK0-1/opis-testowy.csv','rb');$header=fgetcsv($h,0,';','"','');$header[0]=preg_replace('/^\xEF\xBB\xBF/','',$header[0]);$r=array_combine($header,fgetcsv($h,0,';','"',''));fclose($h);if($r['produkt_sku']!=='OREDK0-1')throw new Exception('Wrong source');
$short=$r['opis'];$long='';$titles=['Kluczowe cechy i zalety','Zastosowanie i sposób użycia','Specyfikacja techniczna i zawartość zestawu','Najczęstsze pytania'];
foreach($titles as $i=>$title){$long.=($i?'<hr>':'').'<h2>✅ '.$title.'</h2>'.$r['opis_dodatkowy_'.($i+1)];}
echo json_encode(['id_product'=>$before['id_product'],'name'=>$before['name'],'short_length'=>mb_strlen($short),'long_length'=>mb_strlen($long)],JSON_UNESCAPED_UNICODE).PHP_EOL;
if(!in_array('--apply',$argv,true))exit;
$dir=__DIR__.'/base-test-apply-'.date('Ymd-His');mkdir($dir,0700);if(file_put_contents($dir.'/before.json',json_encode($before,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR))===false)throw new Exception('Backup failed');
$db->beginTransaction();try{
$lock=$db->prepare("SELECT * FROM {$prefix}product_lang WHERE id_product=? AND id_shop=1 AND id_lang=? FOR UPDATE");$lock->execute([$before['id_product'],$before['id_lang']]);if($lock->fetch()!==$before)throw new Exception('Concurrent change');
$u=$db->prepare("UPDATE {$prefix}product_lang SET description_short=?,description=? WHERE id_product=? AND id_shop=1 AND id_lang=?");$u->execute([$short,$long,$before['id_product'],$before['id_lang']]);$db->commit();
}catch(Throwable $e){if($db->inTransaction())$db->rollBack();throw $e;}
$q->execute(['OREDK0-1']);$actual=$q->fetch();$expected=$before;$expected['description_short']=$short;$expected['description']=$long;if($actual!==$expected)throw new Exception('Readback mismatch');
file_put_contents($dir.'/actual.json',json_encode($actual,JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT));echo json_encode(['verified'=>true,'id_product'=>$before['id_product'],'backup'=>$dir],JSON_UNESCAPED_SLASHES).PHP_EOL;
