<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
require 'C:/xampp/htdocs/prestashop8/config/config.inc.php';
Shop::setContext(Shop::CONTEXT_SHOP,1);
$db=Db::getInstance();$en=(int)Language::getIdByIso('en');
$f=fopen('C:/Users/ZMIEN NAZWE 1/Downloads/request_sql_5(4).csv','r');$header=fgetcsv($f,0,';','"','');$rows=[];while(($a=fgetcsv($f,0,';','"',''))!==false){if($a===[null])continue;$rows[]=array_combine($header,$a);}fclose($f);
$map=['name'=>'nazwa','description_short'=>'opis_krotki','description'=>'opis_pelny','link_rewrite'=>'slug','meta_title'=>'meta_title','meta_description'=>'meta_description','meta_keywords'=>'meta_keywords','available_now'=>'dostepnosc_teraz','available_later'=>'dostepnosc_pozniej'];
$errors=[];$normalized=[];$products=[];
foreach($rows as $r){
 $matches=$db->executeS('SELECT id_product FROM '._DB_PREFIX_."product WHERE reference='".pSQL($r['reference'])."'");
 if(count($matches)!==1){$errors[]=$r['reference'].' count '.count($matches);continue;}
 $id=(int)$matches[0]['id_product'];$p=new Product($id,false,null,1);
 if($p->active||abs($p->price-(float)$r['cena_detaliczna_netto'])>0.000001||abs($p->wholesale_price-(float)$r['cena_zakupu_netto'])>0.000001)$errors[]=$r['reference'].' state/price mismatch';
 foreach($map as $field=>$col)foreach(['pl'=>1,'en'=>$en] as $iso=>$lang){
  $original=$r[$col.'_'.$iso];$stored=(string)($p->{$field}[$lang]??'');
  if($original===$stored)continue;
  $expected=in_array($field,['description','description_short'])?Tools::purifyHTML($original):$original;
  if(trim($expected)===trim($stored))$normalized[]=['reference'=>$r['reference'],'field'=>$field,'lang'=>$iso,'reason'=>'HTML purifier / whitespace'];
  else $errors[]=['reference'=>$r['reference'],'field'=>$field,'lang'=>$iso,'source'=>$original,'stored'=>$stored,'expected'=>$expected];
 }
 $products[]=['source_id'=>(int)$r['id_product'],'local_id'=>$id,'reference'=>$r['reference'],'name'=>$p->name[1],'category_id'=>(int)$p->id_category_default,'active'=>(int)$p->active,'price'=>(float)$p->price];
}
$report=['target'=>'http://localhost/prestashop8/','source_rows'=>count($rows),'imported'=>count($products),'total_products'=>(int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product'),'language_en'=>$en,'normalized'=>$normalized,'errors'=>$errors,'products'=>$products];
file_put_contents(__DIR__.'/tough-dog-import-result.json',json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));
unset($report['products']);echo json_encode($report,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE);
exit(count($errors)?1:0);
