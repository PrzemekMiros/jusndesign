<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
require 'C:/xampp/htdocs/prestashop8/config/config.inc.php';error_reporting(E_ALL & ~E_DEPRECATED);Shop::setContext(Shop::CONTEXT_SHOP,1);
$db=Db::getInstance();$state=json_decode(file_get_contents(__DIR__.'/suspension-import-state.json'),true);$rows=json_decode(file_get_contents(__DIR__.'/suspension-source.json'),true);
$errors=[];$seen=[];$active=0;$thumbs=0;$examples=[];$types=ImageType::getImagesTypes('products');
$map=['name'=>'nazwa','description_short'=>'opis_krotki','description'=>'opis_pelny','link_rewrite'=>'slug','meta_title'=>'meta_title','meta_description'=>'meta_description','meta_keywords'=>'meta_keywords','available_now'=>'dostepnosc_teraz','available_later'=>'dostepnosc_pozniej'];
foreach($rows as $r){
 $id=$state['products'][$r['reference']]??0;$p=new Product($id,false,null,1);
 if(!isset($seen[$id])){
  $seen[$id]=true;$active+=(int)$p->active;
  if(!$id||$p->reference!==$r['reference']||(int)$p->active!==(int)$r['aktywny_w_sklepie']||abs($p->price-(float)$r['cena_detaliczna_netto'])>0.000001)$errors[]='Product mismatch '.$r['reference'];
  foreach($map as $field=>$col)foreach(['pl'=>1,'en'=>2] as $iso=>$lang){$expected=$r[$col.'_'.$iso];if(in_array($field,['description','description_short']))$expected=Tools::purifyHTML($expected);if(trim((string)$p->{$field}[$lang])!==trim($expected))$errors[]='Text mismatch '.$r['reference'].' '.$field.' '.$iso;}
  $coverCount=(int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'image_shop WHERE id_shop=1 AND cover=1 AND id_product='.$id);if($coverCount!==1)$errors[]='Cover count '.$id;
  if(is_numeric($r['cena_hurtowa_netto'])){$price=$db->getValue('SELECT price FROM '._DB_PREFIX_.'specific_price WHERE id_product='.$id.' AND id_shop=1');if(abs((float)$price-(float)$r['cena_hurtowa_netto'])>0.000001)$errors[]='Wholesale price mismatch';}
 }
 $imageId=$state['images'][$r['id_zdjecia_zrodlowego']]??0;$img=new Image($imageId);
 if(!$imageId||(int)$img->id_product!==$id||(int)$img->position!==(int)$r['kolejnosc_zdjecia'])$errors[]='Image identity/position mismatch';
 $cover=$db->getValue('SELECT cover FROM '._DB_PREFIX_.'image_shop WHERE id_shop=1 AND id_image='.(int)$imageId);if((int)$cover!==(int)$r['zdjecie_glowne'])$errors[]='Cover mismatch';
 foreach(['pl'=>1,'en'=>2] as $iso=>$lang)if((string)$img->legend[$lang]!==$r['podpis_zdjecia_'.$iso])$errors[]='Caption mismatch';
 $base=_PS_PROD_IMG_DIR_.$img->getExistingImgPath();if(!@getimagesize($base.'.jpg'))$errors[]='Missing original '.$imageId;
 foreach($types as $t){if(!@getimagesize($base.'-'.$t['name'].'.jpg'))$errors[]='Missing thumbnail '.$imageId.' '.$t['name'];else $thumbs++;}
 if(count($examples)<3&&$r['zdjecie_glowne']==='1'&&$p->active)$examples[]=['product'=>'http://localhost/prestashop8/index.php?controller=product&id_product='.$id.'&id_lang=1','image'=>'http://localhost/prestashop8/img/p/'.$img->getExistingImgPath().'.jpg'];
}
$total=(int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product');if($total!==$state['before']+52)$errors[]='Total mismatch';
$result=['products'=>count($seen),'images'=>count($state['images']),'thumbnails'=>$thumbs,'active'=>$active,'inactive'=>count($seen)-$active,'total'=>$total,'errors'=>$errors,'examples'=>$examples];
file_put_contents(__DIR__.'/suspension-verification.json',json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES));echo json_encode($result,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE|JSON_UNESCAPED_SLASHES);exit(count($errors)?1:0);
