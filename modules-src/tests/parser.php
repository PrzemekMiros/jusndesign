<?php
require __DIR__.'/../orecsvmanager/classes/OreCsv.php';
$count=0;
function check($v,$msg){global $count;if(!$v)throw new Exception($msg);++$count;}
function csv($rows){$p=tempnam(sys_get_temp_dir(),'oretest');$h=fopen($p,'wb');foreach($rows as $r)fputcsv($h,$r,';','"','');fclose($h);return $p;}
function fails($rows,$fields){$p=csv($rows);try{OreCsv::read($p,'pl',$fields);throw new LogicException('Expected error');}catch(LogicException $e){throw $e;}catch(Exception $e){check(true,'rejected');}finally{unlink($p);}}
$p=csv([['reference','description_short','description','quantity'],['SKU','<p>A;B</p>','<p>Nowa linia' . "\n" . 'test</p>','0']]);$r=OreCsv::read($p,'pl',['description','quantity']);check($r['items']['SKU']['quantity']==='0','Zero preserved');check(strpos($r['items']['SKU']['description'],"\n")!==false,'Multiline');unlink($p);
$p=csv([['reference','quantity','stan_magazynowy'],['SKU','0','12'],['SKU','0','12']]);$r=OreCsv::read($p,'pl',['quantity']);check($r['items']['SKU']['quantity']==='12','Actual stock priority');check($r['duplicates']===1,'Photo duplicate');unlink($p);
fails([['reference','quantity'],['SKU','1'],['SKU','2']],['quantity']);
fails([['reference','id_tax_rules_group','quantity'],['SKU','1','0']],['quantity']);
fails([['reference','iso_code','description'],['SKU','en','test']],['description']);
fails([['reference','quantity'],['SKU','1.5']],['quantity']);
fails([['reference','cena'],['SKU','123.00']],['price']);
$p=csv([['produkt_sku','opis','opis_dodatkowy_1','opis_dodatkowy_2','opis_dodatkowy_3','opis_dodatkowy_4'],['SKU','intro','a','b','c','d']]);$r=OreCsv::read($p,'pl',['description_short','description']);check($r['items']['SKU']['description']==='a<hr>b<hr>c<hr>d','Base assembly');unlink($p);
$p=csv([['reference','description'],['SKU','']]);check(OreCsv::read($p,'pl',['description'])['items']['SKU']===[],'Blank ignored');check(OreCsv::read($p,'pl',['description'],true)['items']['SKU']['description']==='','Explicit clear');unlink($p);
echo 'PASS '.$count." assertions\n";
