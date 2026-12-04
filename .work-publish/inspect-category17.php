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

$category=$db->query("SELECT id_category,name,link_rewrite FROM {$prefix}category_lang WHERE id_category=17 AND id_shop=1 AND id_lang=1")->fetch();
$products=$db->query("SELECT p.id_product,p.reference,ps.active,pl.name FROM {$prefix}category_product cp JOIN {$prefix}product p ON p.id_product=cp.id_product JOIN {$prefix}product_shop ps ON ps.id_product=p.id_product AND ps.id_shop=1 JOIN {$prefix}product_lang pl ON pl.id_product=p.id_product AND pl.id_shop=1 AND pl.id_lang=1 WHERE cp.id_category=17 ORDER BY p.id_product")->fetchAll();
file_put_contents(__DIR__.'/category17-current.json',json_encode(['category'=>$category,'products'=>$products],JSON_PRETTY_PRINT|JSON_UNESCAPED_UNICODE));echo json_encode(['category'=>$category,'count'=>count($products),'inactive'=>count(array_filter($products,fn($p)=>!$p['active']))],JSON_UNESCAPED_UNICODE);