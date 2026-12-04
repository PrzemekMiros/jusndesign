<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';$_SERVER['REQUEST_METHOD']='GET';
require 'C:/xampp/htdocs/prestashop8/config/config.inc.php';error_reporting(E_ALL&~E_DEPRECATED);Shop::setContext(Shop::CONTEXT_SHOP,1);
$ctx=Context::getContext();$ctx->shop=new Shop(1);$ctx->language=new Language(1);$ctx->employee=new Employee(1);
$shop=Db::getInstance()->getRow('SELECT domain,physical_uri FROM '._DB_PREFIX_.'shop_url WHERE main=1 AND id_shop=1');if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
Module::$update_translations_after_install=false;
$m=Module::getInstanceByName('orecsvmanager');if(!$m)throw new Exception('Module missing');
if(Module::isInstalled('orecsvmanager')&&!Db::getInstance()->getValue("SELECT COUNT(*) FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='"._DB_PREFIX_."orecsv_job'"))$m->uninstall();
if(!Module::isInstalled('orecsvmanager')&&!$m->install())throw new Exception('Install failed');
$save=new ReflectionMethod($m,'saveJob');$save->setAccessible(true);$export=new ReflectionMethod($m,'exportRows');$export->setAccessible(true);
$ids=Db::getInstance()->executeS("SELECT id_product,reference FROM "._DB_PREFIX_."product WHERE reference IN ('OREDK0-1','OREDK2-3B') ORDER BY id_product");if(count($ids)!==2)throw new Exception('Fixture missing');
$original=[];foreach($ids as $id)$original[$id['id_product']]=$m->snapshot($id['id_product'],1);
function fileRows($rows){$p=tempnam(sys_get_temp_dir(),'orecsv');$h=fopen($p,'wb');foreach($rows as $r)fputcsv($h,$r,';','"','');fclose($h);return $p;}
$p=fileRows([['reference','description_short'],[$ids[0]['reference'],'<p>Test importu CSV — zapis i odtworzenie.</p>']]);
try{
 $data=$m->prepare($p,1,['description_short'],false);if($data['errors'])throw new Exception(json_encode($data['errors']));$job=$save->invoke($m,'preview',$data);if($m->applyJob($job)!==1)throw new Exception('Update failed');echo "PASS description update\n";
 try{$m->applyJob($job);throw new LogicException('Replay accepted');}catch(LogicException $e){throw $e;}catch(Exception $e){echo "PASS replay rejected\n";}
 $restore=$data;$restore['items'][0]['before']=$m->snapshot($ids[0]['id_product'],1);$restore['items'][0]['changes']=['description_short'=>$original[$ids[0]['id_product']]['lang']['description_short']];$m->applyJob($save->invoke($m,'preview',$restore));
 $data['items'][0]['before']=$m->snapshot($ids[0]['id_product'],1);$data['items'][]=['id'=>$ids[1]['id_product'],'reference'=>$ids[1]['reference'],'before'=>$m->snapshot($ids[1]['id_product'],1),'changes'=>['description_short'=>'<p>Never commit</p>']];$data['items'][1]['before']['lang']['name']='STALE';
 try{$m->applyJob($save->invoke($m,'preview',$data));throw new LogicException('Stale accepted');}catch(LogicException $e){throw $e;}catch(Exception $e){echo "PASS concurrent change rolls back entire batch\n";}
 foreach($ids as $id)if($m->snapshot($id['id_product'],1)!==$original[$id['id_product']])throw new Exception('Original data not restored');
 $rows=$export->invoke($m,1,8);if(count($rows)<50)throw new Exception('Export incomplete');echo 'PASS export '.count($rows)." products\n";
 $bad=fileRows([['reference','description'],['DOES-NOT-EXIST-ORE','x']]);$b=$m->prepare($bad,1,['description'],false);unlink($bad);if(count($b['errors'])!==1||count($b['items']))throw new Exception('Missing SKU guard');echo "PASS missing SKU rejected\n";
 echo 'PASS PrestaShop '._PS_VERSION_." integration; original products unchanged\n";
}finally{unlink($p);foreach($ids as $id){$now=$m->snapshot($id['id_product'],1);$old=$original[$id['id_product']];if($now!==$old){Db::getInstance()->update('product_lang',['description_short'=>pSQL($old['lang']['description_short'],true)],'id_product='.(int)$id['id_product'].' AND id_shop=1 AND id_lang=1');}}}
