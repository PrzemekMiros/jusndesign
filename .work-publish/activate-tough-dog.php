<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
require 'C:/xampp/htdocs/prestashop8/config/config.inc.php';
Shop::setContext(Shop::CONTEXT_SHOP,1);
$db=Db::getInstance();
$shop=$db->getRow('SELECT * FROM '._DB_PREFIX_."shop_url WHERE id_shop=1 AND main=1");
if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$report=json_decode(file_get_contents(__DIR__.'/tough-dog-import-result.json'),true,512,JSON_THROW_ON_ERROR);
$entries=$report['products'];
if(count($entries)!==122)throw new Exception('Unexpected import count');
$before=$db->executeS('SELECT id_product,active FROM '._DB_PREFIX_.'product_shop WHERE id_shop=1');
$ids=[];$backup=[];
foreach($entries as $entry){
 $p=new Product((int)$entry['local_id'],false,null,1);
 if(!Validate::isLoadedObject($p)||$p->reference!==$entry['reference'])throw new Exception('Product identity mismatch');
 $ids[]=(int)$p->id;$backup[]=['id'=>(int)$p->id,'reference'=>$p->reference,'active'=>(int)$p->active];
}
if(count(array_unique($ids))!==122)throw new Exception('Duplicate IDs');
file_put_contents(__DIR__.'/tough-dog-before-activation.json',json_encode($backup,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));
foreach($ids as $id){
 $p=new Product($id,false,null,1);$p->id_shop_list=[1];$p->active=1;
 $p->setFieldsToUpdate(['active'=>true]);
 if(!$p->update())throw new Exception('Activation failed: '.$id);
}
$after=$db->executeS('SELECT id_product,active FROM '._DB_PREFIX_.'product_shop WHERE id_shop=1');
$status=array_column($after,'active','id_product');
foreach($ids as $id)if((int)$status[$id]!==1)throw new Exception('Verification failed');
foreach($before as $row)if(!in_array((int)$row['id_product'],$ids,true)&&(int)$row['active']!==(int)$status[$row['id_product']])throw new Exception('Unrelated status changed');
echo 'VERIFIED: 122 imported products active; other product statuses unchanged.'.PHP_EOL;
