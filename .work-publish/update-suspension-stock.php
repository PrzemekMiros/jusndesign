<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
$root='C:/xampp/htdocs/prestashop8';
$cfg=(require $root.'/app/config/parameters.php')['parameters'];
if(!in_array($cfg['database_host'],['localhost','127.0.0.1'],true))throw new Exception('Nonlocal database');
require $root.'/config/config.inc.php';
error_reporting(E_ALL & ~E_DEPRECATED);Shop::setContext(Shop::CONTEXT_SHOP,1);
$ctx=Context::getContext();$ctx->shop=new Shop(1);$ctx->language=new Language(1);$ctx->currency=new Currency(1);
$db=Db::getInstance();$prefix=_DB_PREFIX_;
$shop=$db->getRow("SELECT domain,physical_uri FROM {$prefix}shop_url WHERE id_shop=1 AND main=1");
if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$file='C:/Users/ZMIEN NAZWE 1/Downloads/request_sql_5(1).csv';
$h=fopen($file,'rb');$header=fgetcsv($h,0,';','"','');$header[0]=preg_replace('/^\xEF\xBB\xBF/','',$header[0]);$source=[];
while(($r=fgetcsv($h,0,';','"',''))!==false){$r=array_combine($header,$r);$ref=$r['reference'];$qty=$r['stan_magazynowy']??'';if(!preg_match('/^-?\d+$/',$qty)||empty($r['id_stanu_magazynowego']))throw new Exception('Invalid stock '.$ref);if(isset($source[$ref])&&$source[$ref]!== (int)$qty)throw new Exception('Conflicting rows');$source[$ref]=(int)$qty;}
fclose($h);if(count($source)!==53)throw new Exception('Unexpected count');
$before=[];$missing=[];
foreach($source as $ref=>$qty){
 $matches=$db->executeS("SELECT p.id_product FROM {$prefix}product p JOIN {$prefix}product_shop ps ON ps.id_product=p.id_product AND ps.id_shop=1 WHERE p.reference='".pSQL($ref)."'");
 if(!$matches){$missing[]=$ref;continue;}if(count($matches)!==1)throw new Exception('Ambiguous reference');
 $id=(int)$matches[0]['id_product'];
 if((int)$db->getValue("SELECT COUNT(*) FROM {$prefix}product_attribute WHERE id_product=$id"))throw new Exception('Combinations require individual stock');
 $stockId=(int)StockAvailable::getStockAvailableIdByProductId($id,0,1);
 $stock=$db->getRow("SELECT * FROM {$prefix}stock_available WHERE id_stock_available=$stockId");
 if(!$stock||$stock['depends_on_stock'])throw new Exception('Unsupported stock configuration');
 $before[$ref]=['id_product'=>$id,'stock'=>$stock,'target'=>$qty];
}
echo json_encode(['matched'=>count($before),'missing'=>$missing]).PHP_EOL;
if(!in_array('--apply',$argv,true))exit;
$dir=__DIR__.'/stock-update-'.date('Ymd-His');if(!mkdir($dir,0700))throw new Exception('Backup failed');
if(file_put_contents($dir.'/before.json',json_encode($before,JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR))===false||!copy($file,$dir.'/source.csv'))throw new Exception('Backup failed');
$db->execute('START TRANSACTION');
try{
 foreach($before as $ref=>$entry){StockAvailable::setQuantity($entry['id_product'],0,$entry['target'],1);}
 $after=[];foreach($before as $ref=>$entry){$sid=(int)$entry['stock']['id_stock_available'];$row=$db->getRow("SELECT * FROM {$prefix}stock_available WHERE id_stock_available=$sid");if((int)$row['quantity']!==$entry['target'])throw new Exception('Readback mismatch '.$ref);$after[$ref]=$row;}
 if(!$db->execute('COMMIT'))throw new Exception('Commit failed');
}catch(Throwable $e){$db->execute('ROLLBACK');throw $e;}
$verified=[];foreach($before as $ref=>$entry){$sid=(int)$entry['stock']['id_stock_available'];$row=$db->getRow("SELECT * FROM {$prefix}stock_available WHERE id_stock_available=$sid",false);if((int)$row['quantity']!==$entry['target'])throw new Exception('Post commit mismatch');$verified[$ref]=$row;}
file_put_contents($dir.'/actual.json',json_encode($verified,JSON_PRETTY_PRINT|JSON_THROW_ON_ERROR));
$result=['matched'=>count($before),'changed'=>count(array_filter($before,fn($r)=>(int)$r['stock']['quantity']!==$r['target'])),'positive'=>count(array_filter($before,fn($r)=>$r['target']>0)),'zero'=>count(array_filter($before,fn($r)=>$r['target']===0)),'missing'=>$missing,'verified'=>count($verified),'backup'=>$dir];
file_put_contents($dir.'/result.json',json_encode($result,JSON_PRETTY_PRINT));echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_SLASHES).PHP_EOL;
