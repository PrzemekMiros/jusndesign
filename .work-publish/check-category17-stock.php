<?php
ob_start(); require __DIR__.'/inspect-category17.php'; ob_end_clean();
$stocks=$db->query("SELECT p.reference,s.id_shop,s.id_shop_group,s.id_product_attribute,s.quantity,s.out_of_stock FROM {$prefix}category_product cp JOIN {$prefix}product p ON p.id_product=cp.id_product LEFT JOIN {$prefix}stock_available s ON s.id_product=p.id_product WHERE cp.id_category=17 ORDER BY p.id_product")->fetchAll();
$source=json_decode(file_get_contents(__DIR__.'/suspension-source.json'),true);$unique=[];foreach($source as $r)$unique[$r['reference']]=$r;
$fields=array_values(array_filter(array_keys($source[0]),fn($k)=>preg_match('/quantity|stock|ilosc/i',$k)));
$values=[];foreach($fields as $f){$values[$f]=array_count_values(array_map(fn($r)=>(string)$r[$f],array_values($unique)));}
echo json_encode(['stock_rows'=>count($stocks),'quantities'=>array_count_values(array_map(fn($r)=>(string)$r['quantity'],$stocks)),'shops'=>array_unique(array_column($stocks,'id_shop')),'source_products'=>count($unique),'source_stock_fields'=>$values],JSON_PRETTY_PRINT);
