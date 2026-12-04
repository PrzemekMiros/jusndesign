<?php
$p = (require 'C:/xampp/htdocs/prestashop8/app/config/parameters.php')['parameters'];
if (!in_array($p['database_host'], ['localhost', '127.0.0.1'])) throw new Exception('Nonlocal database');
$db = new PDO('mysql:host='.$p['database_host'].';dbname='.$p['database_name'].';charset=utf8mb4', $p['database_user'], $p['database_password'], [PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
$prefix=$p['database_prefix'];
$queries=[
 'shops'=>"SELECT * FROM {$prefix}shop_url",
 'languages'=>"SELECT id_lang,iso_code,active,name FROM {$prefix}lang",
 'currencies'=>"SELECT id_currency,iso_code,conversion_rate FROM {$prefix}currency",
 'categories'=>"SELECT c.id_category,c.id_parent,l.id_lang,l.name FROM {$prefix}category c JOIN {$prefix}category_lang l ON l.id_category=c.id_category WHERE l.id_shop=1",
 'manufacturers'=>"SELECT id_manufacturer,name FROM {$prefix}manufacturer",
 'groups'=>"SELECT id_group,id_lang,name FROM {$prefix}group_lang",
 'tax_rules'=>"SELECT g.id_tax_rules_group,g.name,t.rate,r.id_country FROM {$prefix}tax_rules_group g JOIN {$prefix}tax_rule r ON r.id_tax_rules_group=g.id_tax_rules_group JOIN {$prefix}tax t ON t.id_tax=r.id_tax",
 'products'=>"SELECT p.id_product,p.reference,l.name FROM {$prefix}product p LEFT JOIN {$prefix}product_lang l ON l.id_product=p.id_product AND l.id_lang=1 AND l.id_shop=1",
];
$out=[];foreach($queries as $key=>$query)$out[$key]=$db->query($query)->fetchAll(PDO::FETCH_ASSOC);
echo json_encode($out, JSON_UNESCAPED_UNICODE|JSON_PRETTY_PRINT);
