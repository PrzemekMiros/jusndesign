<?php
$_SERVER['HTTP_HOST']='localhost';$_SERVER['SERVER_NAME']='localhost';$_SERVER['REQUEST_URI']='/prestashop8/';$_SERVER['SCRIPT_NAME']='/prestashop8/index.php';
require 'C:/xampp/htdocs/prestashop8/config/config.inc.php';
error_reporting(E_ALL & ~E_DEPRECATED);Shop::setContext(Shop::CONTEXT_SHOP,1);
$ctx=Context::getContext();$ctx->shop=new Shop(1);$ctx->language=new Language(1);$ctx->currency=new Currency(1);
$db=Db::getInstance();$shop=$db->getRow('SELECT * FROM '._DB_PREFIX_.'shop_url WHERE id_shop=1 AND main=1');
if($shop['domain']!=='localhost'||$shop['physical_uri']!=='/prestashop8/')throw new Exception('Wrong target');
$rows=json_decode(file_get_contents(__DIR__.'/suspension-source.json'),true,512,JSON_THROW_ON_ERROR);
$products=[];foreach($rows as $r){$ref=$r['reference'];if(!$ref)throw new Exception('Empty reference');if(!isset($products[$ref]))$products[$ref]=['row'=>$r,'images'=>[]];$products[$ref]['images'][]=$r;}
if(count($products)!==52||count($rows)!==290)throw new Exception('Unexpected input');
$languages=['pl'=>(int)Language::getIdByIso('pl'),'en'=>(int)Language::getIdByIso('en')];
$translations=['name'=>'nazwa','description_short'=>'opis_krotki','description'=>'opis_pelny','link_rewrite'=>'slug','meta_title'=>'meta_title','meta_description'=>'meta_description','meta_keywords'=>'meta_keywords','available_now'=>'dostepnosc_teraz','available_later'=>'dostepnosc_pozniej'];
$fields=['reference','supplier_reference','ean13','isbn','upc','mpn','width','height','depth','weight','on_sale','online_only','ecotax','unity','unit_price','unit_price_ratio','additional_shipping_cost','minimal_quantity','quantity_discount','available_date','show_condition','condition','additional_delivery_times','location','low_stock_alert','low_stock_threshold'];
$manufacturer=(int)$db->getValue('SELECT id_manufacturer FROM '._DB_PREFIX_."manufacturer WHERE name='Tough Dog'");
$parent=(int)$db->getValue('SELECT id_category FROM '._DB_PREFIX_."category_lang WHERE id_shop=1 AND id_lang=1 AND name='Zawieszenia Tough Dog'");
if(!$manufacturer||!$parent||!$languages['en'])throw new Exception('Missing dependencies');
function productFromRow($r,$category){global $fields,$translations,$languages,$manufacturer;
 $p=new Product(null,false,null,1);foreach($fields as $f)if(isset($r[$f])&&$r[$f]!=='')$p->$f=$r[$f];
 $p->id_shop_list=[1];$p->id_shop_default=1;$p->id_manufacturer=$manufacturer;$p->id_category_default=$category;$p->id_tax_rules_group=1;
 $p->price=(float)$r['cena_detaliczna_netto'];$p->wholesale_price=(float)$r['cena_zakupu_netto'];$p->active=(int)$r['aktywny_w_sklepie'];$p->state=1;$p->product_type='standard';$p->indexed=0;
 $p->available_for_order=(int)$r['dostepny_do_zamowienia'];$p->show_price=(int)$r['pokazuj_cene'];$p->visibility=$r['widocznosc'];$p->redirect_type='default';
 foreach($translations as $f=>$col){$v=[];foreach($languages as $iso=>$id)$v[$id]=$r[$col.'_'.$iso];$p->$f=$v;}
 foreach([$p->validateFields(false,true),$p->validateFieldsLang(false,true)] as $valid)if($valid!==true)throw new Exception($r['reference'].': '.$valid);
 return $p;
}
$statePath=__DIR__.'/suspension-import-state.json';
$state=file_exists($statePath)?json_decode(file_get_contents($statePath),true):['products'=>[],'images'=>[]];
function saveState(){global $state,$statePath;file_put_contents($statePath,json_encode($state,JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));}
foreach($products as $ref=>$entry){
 $r=$entry['row'];productFromRow($r,$parent);
 $existing=(int)$db->getValue('SELECT id_product FROM '._DB_PREFIX_."product WHERE reference='".pSQL($ref)."'");
 if($existing&&($state['products'][$ref]??0)!==$existing)throw new Exception('Untracked existing product '.$ref);
 if($r['grupa_regul_podatkowych']!=='61'||$r['domyslna_kategoria_sklepu']!=='124'||$r['cache_default_attribute']!=='0')throw new Exception('Unexpected mapping');
 $covers=0;foreach($entry['images'] as $img){if(!@getimagesize(__DIR__.'/suspension-images/'.$img['id_zdjecia_zrodlowego'].'.jpg'))throw new Exception('Invalid image');$covers+=(int)$img['zdjecie_glowne'];}
 if($covers!==1)throw new Exception('Expected one cover '.$ref);
}
echo 'VALIDATED 52 products, 290 image files'.PHP_EOL;
if(!in_array('--apply',$argv,true))exit;
if(!isset($state['backup'])){
 $params=(require 'C:/xampp/htdocs/prestashop8/app/config/parameters.php')['parameters'];
 if(!in_array($params['database_host'],['localhost','127.0.0.1']))throw new Exception('Nonlocal database');
 $backup=__DIR__.'/prestashop8-before-suspension-'.date('Ymd-His').'.sql';
 $proc=proc_open(['C:/xampp/mysql/bin/mysqldump.exe','--host='.$params['database_host'],'--user='.$params['database_user'],'--single-transaction','--skip-lock-tables','--result-file='.$backup,$params['database_name']],[0=>['pipe','r'],1=>['pipe','w'],2=>['pipe','w']],$pipes,null,array_merge(getenv(),['MYSQL_PWD'=>$params['database_password']]));
 fclose($pipes[0]);stream_get_contents($pipes[1]);fclose($pipes[1]);stream_get_contents($pipes[2]);fclose($pipes[2]);if(proc_close($proc)!==0||filesize($backup)<1000)throw new Exception('Backup failed');
 $state['backup']=$backup;$state['before']=(int)$db->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product');saveState();
}
if(!isset($state['category'])){
 $c=new Category();$c->id_parent=$parent;$c->active=1;$c->id_shop_default=1;$c->id_shop_list=[1];$c->groupBox=[1,2,3];$c->name=[$languages['pl']=>'Tough Dog zestawy zawieszeń',$languages['en']=>'Tough Dog suspension kits'];$c->link_rewrite=[$languages['pl']=>'tough-dog-zestawy-zawieszen',$languages['en']=>'tough-dog-suspension-kits'];if(!$c->add())throw new Exception('Category failed');$state['category']=(int)$c->id;saveState();
}
$types=ImageType::getImagesTypes('products');$count=0;
foreach($products as $ref=>$entry){
 $r=$entry['row'];
 if(!isset($state['products'][$ref])){$p=productFromRow($r,$state['category']);if(!$p->add())throw new Exception('Product failed');$state['products'][$ref]=(int)$p->id;saveState();}else $p=new Product($state['products'][$ref],false,null,1);
 $p->updateCategories([$parent,$state['category']]);StockAvailable::setQuantity((int)$p->id,0,0,1);StockAvailable::setProductOutOfStock((int)$p->id,(int)$r['out_of_stock'],1);
 foreach($entry['images'] as $row){
  $sourceId=$row['id_zdjecia_zrodlowego'];
  if(isset($state['images'][$sourceId])){$img=new Image($state['images'][$sourceId]);if((int)$img->id_product!==(int)$p->id)throw new Exception('Image mismatch');}
  else{$img=new Image();$img->id_product=(int)$p->id;$img->id_shop_list=[1];$img->position=(int)$row['kolejnosc_zdjecia'];$img->cover=(bool)$row['zdjecie_glowne'];$img->legend=[$languages['pl']=>$row['podpis_zdjecia_pl'],$languages['en']=>$row['podpis_zdjecia_en']];if(!$img->add())throw new Exception('Image add failed');$img->associateTo([1]);$state['images'][$sourceId]=(int)$img->id;saveState();}
  $source=__DIR__.'/suspension-images/'.$sourceId.'.jpg';$dest=$img->getPathForCreation();
  if(!file_exists($dest.'.jpg')&&!ImageManager::resize($source,$dest.'.jpg'))throw new Exception('Original failed');
  foreach($types as $type){$file=$dest.'-'.$type['name'].'.jpg';if(!file_exists($file)&&!ImageManager::resize($source,$file,(int)$type['width'],(int)$type['height']))throw new Exception('Thumbnail failed');}
 }
 if(is_numeric($r['cena_hurtowa_netto'])){
  $group=(int)$db->getValue('SELECT id_group FROM '._DB_PREFIX_."group_lang WHERE id_lang=1 AND name='Klient hurtowy'");
  if(!$group){$g=new Group();$g->name=[1=>'Klient hurtowy',$languages['en']=>'Wholesale customer'];$g->reduction=0;$g->price_display_method=1;$g->show_prices=1;$g->id_shop_list=[1];if(!$g->add())throw new Exception('Group failed');$group=(int)$g->id;}
  $existing=(int)$db->getValue('SELECT id_specific_price FROM '._DB_PREFIX_.'specific_price WHERE id_product='.(int)$p->id.' AND id_group='.$group.' AND id_shop=1');
  if(!$existing){$sp=new SpecificPrice();$sp->id_product=(int)$p->id;$sp->id_shop=1;$sp->id_shop_group=0;$sp->id_cart=0;$sp->id_product_attribute=0;$sp->id_currency=0;$sp->id_country=0;$sp->id_group=$group;$sp->id_customer=0;$sp->price=(float)$r['cena_hurtowa_netto'];$sp->from_quantity=1;$sp->reduction=0;$sp->reduction_type='amount';$sp->from='0000-00-00 00:00:00';$sp->to='0000-00-00 00:00:00';if(!$sp->add())throw new Exception('Wholesale failed');}
 }
 $count++;echo 'Imported '.$count.'/52 '.$ref.PHP_EOL;
}
$state['complete']=true;saveState();echo 'IMPORT COMPLETE'.PHP_EOL;
