<?php
// Local-only, additive import. No source identifiers are forced into the target.
error_reporting(E_ALL & ~E_DEPRECATED);
ini_set('display_errors', '1');
$root='C:/xampp/htdocs/prestashop8';
$csv='C:/Users/ZMIEN NAZWE 1/Downloads/request_sql_5(4).csv';
$apply=in_array('--apply', $argv, true);
$_SERVER['HTTP_HOST']='localhost';
$_SERVER['SERVER_NAME']='localhost';
$_SERVER['REQUEST_URI']='/prestashop8/';
$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
require $root.'/config/config.inc.php';
Shop::setContext(Shop::CONTEXT_SHOP, 1);
$ctx=Context::getContext();
$ctx->shop=new Shop(1);
$ctx->language=new Language(1);
$ctx->currency=new Currency(1);
$db=Db::getInstance();
$shop=$db->getRow('SELECT * FROM '._DB_PREFIX_."shop_url WHERE id_shop=1 AND main=1");
if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$rows=[];$handle=fopen($csv,'r');$header=fgetcsv($handle,0,';','"','');
while(($values=fgetcsv($handle,0,';','"',''))!==false){
 if($values===[null])continue;
 if(count($values)!==count($header))throw new Exception('Malformed CSV');
 $rows[]=array_combine($header,$values);
}
fclose($handle);
if(count($rows)!==122)throw new Exception('Unexpected row count');
$refs=[];
foreach($rows as $r){
 if(!$r['reference']||isset($refs[$r['reference']]))throw new Exception('Missing/duplicate reference');
 $refs[$r['reference']]=true;
 if($db->getValue('SELECT id_product FROM '._DB_PREFIX_."product WHERE reference='".pSQL($r['reference'])."'"))throw new Exception('Reference already exists: '.$r['reference']);
 if($r['aktywny_w_sklepie']!=='0'||$r['cache_default_attribute']!=='0')throw new Exception('Unexpected state');
}
$langEn=(int)Language::getIdByIso('en');
$languages=['pl'=>1,'en'=>$langEn?:2];
$categories=[
 112=>['Zawieszenia Tough Dog','Tough Dog suspensions'],
 123=>['Tough Dog amortyzatory','Tough Dog shock absorbers'],
 125=>['Tough Dog sprężyny, resory i drążki skrętne','Tough Dog springs, leaf springs, and torsion bars'],
 126=>['Tough Dog amortyzatory skrętu wahacze i drążki panharda','Tough Dog steering dampers, control arms, and Panhard rods'],
 127=>['Tough Dog pozostałe','Tough Dog others'],
 129=>['Tough Dog kolumny zawieszenia','Tough Dog suspension struts'],
 412=>['Zestawy pneumatyczne','Air suspension kits'],
];
$translations=['name'=>'nazwa','description_short'=>'opis_krotki','description'=>'opis_pelny','link_rewrite'=>'slug','meta_title'=>'meta_title','meta_description'=>'meta_description','meta_keywords'=>'meta_keywords','available_now'=>'dostepnosc_teraz','available_later'=>'dostepnosc_pozniej'];
$scalar=['reference','supplier_reference','ean13','isbn','upc','mpn','width','height','depth','weight','on_sale','online_only','ecotax','unity','unit_price','unit_price_ratio','additional_shipping_cost','minimal_quantity','quantity_discount','available_date','show_condition','condition','additional_delivery_times','location','low_stock_alert','low_stock_threshold'];
function makeProduct($r,$languages,$category,$manufacturer){
 global $translations,$scalar;
 $p=new Product(null,false,null,1);
 foreach($scalar as $field){if(isset($r[$field])&&$r[$field]!=='')$p->$field=$r[$field];}
 $p->id_shop_list=[1];$p->id_shop_default=1;$p->id_manufacturer=$manufacturer;$p->id_supplier=0;
 $p->id_category_default=$category;$p->id_tax_rules_group=1;
 $p->price=(float)$r['cena_detaliczna_netto'];$p->wholesale_price=(float)$r['cena_zakupu_netto'];
 $p->active=0;$p->state=1;$p->product_type='standard';$p->indexed=0;
 $p->available_for_order=(int)$r['dostepny_do_zamowienia'];$p->show_price=(int)$r['pokazuj_cene'];$p->visibility=$r['widocznosc'];
 $p->redirect_type='default';$p->id_type_redirected=0;
 foreach($translations as $field=>$column){$texts=[];foreach($languages as $iso=>$id){$texts[$id]=$r[$column.'_'.$iso];} $p->$field=$texts;}
 if($p->validateFields(false,true)!==true)throw new Exception($r['reference'].': '.$p->validateFields(false,true));
 if($p->validateFieldsLang(false,true)!==true)throw new Exception($r['reference'].': '.$p->validateFieldsLang(false,true));
 return $p;
}
foreach($rows as $r){if(!isset($categories[(int)$r['domyslna_kategoria_sklepu']]))throw new Exception('Unknown category');makeProduct($r,$languages,2,1);}
echo 'VALIDATED '.count($rows).' products, PL/EN, inactive; target localhost/prestashop8'.PHP_EOL;
if(!$apply)exit;

// Backup the local database before any catalog mutation. Credentials stay in process memory.
$params=(require $root.'/app/config/parameters.php')['parameters'];
if(!in_array($params['database_host'],['localhost','127.0.0.1']))throw new Exception('Nonlocal database');
$backup=__DIR__.'/prestashop8-before-tough-dog-'.date('Ymd-His').'.sql';
$command=['C:/xampp/mysql/bin/mysqldump.exe','--host='.$params['database_host'],'--user='.$params['database_user'],'--single-transaction','--skip-lock-tables','--result-file='.$backup,$params['database_name']];
$process=proc_open($command,[0=>['pipe','r'],1=>['pipe','w'],2=>['pipe','w']],$pipes,null,array_merge(getenv(),['MYSQL_PWD'=>$params['database_password']]));
if(!is_resource($process))throw new Exception('Backup failed');
fclose($pipes[0]);$stdout=stream_get_contents($pipes[1]);fclose($pipes[1]);$stderr=stream_get_contents($pipes[2]);fclose($pipes[2]);
if(proc_close($process)!==0||filesize($backup)<1000)throw new Exception('Backup failed; import cancelled');
echo 'Backup created: '.basename($backup).PHP_EOL;
$before=(int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product');
$db->execute('START TRANSACTION');
$mapping=[];
try{
 if(!$langEn){
  $l=new Language();$l->name='English (English)';$l->iso_code='en';$l->language_code='en-us';$l->locale='en-US';$l->active=1;$l->is_rtl=0;$l->date_format_lite='m/d/Y';$l->date_format_full='m/d/Y H:i:s';$l->id_shop_list=[1];
  if(!$l->add())throw new Exception('Cannot add English');
  $langEn=(int)$l->id;Language::resetCache();
 }
 $languages['en']=$langEn;
 $manufacturer=(int)$db->getValue('SELECT id_manufacturer FROM '._DB_PREFIX_."manufacturer WHERE name='Tough Dog'");
 if(!$manufacturer){$m=new Manufacturer();$m->name='Tough Dog';$m->active=1;$m->id_shop_list=[1];if(!$m->add())throw new Exception('Manufacturer failed');$manufacturer=(int)$m->id;}
 $categoryMap=[];
 foreach($categories as $sourceId=>$names){
  $parent=$sourceId===112?2:$categoryMap[112];
  $cat=new Category();$cat->id_parent=$parent;$cat->active=1;$cat->id_shop_list=[1];$cat->id_shop_default=1;
  $cat->name=[1=>$names[0],$langEn=>$names[1]];$cat->link_rewrite=[1=>Tools::link_rewrite($names[0]),$langEn=>Tools::link_rewrite($names[1])];
  $cat->groupBox=[1,2,3];
  if(!$cat->add())throw new Exception('Category failed');$categoryMap[$sourceId]=(int)$cat->id;
 }
 foreach($rows as $r){
  $category=$categoryMap[(int)$r['domyslna_kategoria_sklepu']];
  $p=makeProduct($r,$languages,$category,$manufacturer);
  if(!$p->add())throw new Exception('Product add failed: '.$r['reference']);
  if(!$p->updateCategories(array_unique([$categoryMap[112],$category])))throw new Exception('Category association failed');
  // The SQL export contains no reliable stock_available quantities: initialize new products at zero.
  StockAvailable::setQuantity((int)$p->id,0,0,1);
  StockAvailable::setProductOutOfStock((int)$p->id,(int)$r['out_of_stock'],1);
  $mapping[]=['source_id'=>(int)$r['id_product'],'local_id'=>(int)$p->id,'reference'=>$r['reference']];
 }
 if((int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product')!==$before+122)throw new Exception('Count mismatch');
 foreach($mapping as $i=>$entry){
  $r=$rows[$i];$p=new Product($entry['local_id'],false,null,1);
  if($p->active||abs($p->price-(float)$r['cena_detaliczna_netto'])>0.000001)throw new Exception('Price/state mismatch');
  foreach($translations as $field=>$col)foreach($languages as $iso=>$id){if((string)$p->{$field}[$id]!==$r[$col.'_'.$iso])throw new Exception('Translation mismatch: '.$entry['reference'].' '.$field.' '.$iso);}
 }
 $db->execute('COMMIT');
 file_put_contents(__DIR__.'/tough-dog-import-result.json',json_encode(['target'=>'http://localhost/prestashop8/','source_sha256'=>hash_file('sha256',$csv),'backup'=>$backup,'before'=>$before,'after'=>$before+122,'category_map'=>$categoryMap,'language_en'=>$langEn,'products'=>$mapping],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));
 echo 'IMPORTED AND VERIFIED 122 products; total '.($before+122).PHP_EOL;
}catch(Throwable $e){$db->execute('ROLLBACK');throw $e;}
