<?php
if (!defined('_PS_VERSION_')) exit;
require_once __DIR__.'/classes/OreCsv.php';

class OreCsvManager extends Module
{
    private $fields=['description_short'=>'Opis krótki','description'=>'Opis długi','name'=>'Nazwa','price'=>'Cena netto (bez promocji)','quantity'=>'Stan dostępny','ean13'=>'EAN-13','weight'=>'Waga (jednostka sklepu)','active'=>'Aktywność'];
    public function __construct(){ $this->name='orecsvmanager';$this->tab='administration';$this->version='1.0.0';$this->author='ORE4x4';$this->bootstrap=true;$this->need_instance=0;$this->ps_versions_compliancy=['min'=>'8.0.0','max'=>'8.99.99'];parent::__construct();$this->displayName='ORE — Import i eksport CSV';$this->description='Aktualizacja istniejących produktów po indeksie, podgląd zmian i kopie opisów.'; }
    public function install(){return parent::install() && Db::getInstance()->execute('CREATE TABLE IF NOT EXISTS `'._DB_PREFIX_.'orecsv_job` (id_job INT UNSIGNED AUTO_INCREMENT PRIMARY KEY, id_employee INT UNSIGNED NOT NULL, id_shop INT UNSIGNED NOT NULL, state VARCHAR(20) NOT NULL, payload MEDIUMTEXT NOT NULL, date_add DATETIME NOT NULL) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4');}
    // Keep history on uninstall so backups are not silently deleted.
    public function uninstall(){return parent::uninstall();}
    private function esc($s){return htmlspecialchars((string)$s,ENT_QUOTES,'UTF-8');}
    private function db(){return Db::getInstance();}
    private function query($sql){if(!$this->db()->execute($sql,false))throw new Exception('Błąd zapisu w bazie. Operacja została przerwana.');}
    private function token(){return Tools::getAdminTokenLite('AdminModules');}
    private function guard(){
        if(!Validate::isLoadedObject($this->context->employee))throw new Exception('Wymagane logowanie administratora.');
        $rights=Profile::getProfileAccess((int)$this->context->employee->id_profile,(int)Tab::getIdFromClassName('AdminModules'));
        if(empty($rights['edit']))throw new Exception('Brak uprawnienia do edycji modułów.');
        if(Shop::getContext()!==Shop::CONTEXT_SHOP)throw new Exception('Wybierz jeden sklep w kontekście multistore.');
        if($_SERVER['REQUEST_METHOD']==='POST' && !hash_equals($this->token(),(string)Tools::getValue('ore_token')))throw new Exception('Sesja wygasła. Odśwież stronę.');
    }
    private function lang($id){foreach(Language::getLanguages(false) as $l)if((int)$l['id_lang']===(int)$id)return $l;throw new Exception('Nieznany język.');}
    public function snapshot($id,$lang){
        $shop=(int)$this->context->shop->id;$id=(int)$id;$lang=(int)$lang;
        $p=$this->db()->getRow('SELECT reference,ean13,weight FROM '._DB_PREFIX_.'product WHERE id_product='.$id,false);
        $s=$this->db()->getRow('SELECT price,active FROM '._DB_PREFIX_.'product_shop WHERE id_product='.$id.' AND id_shop='.$shop,false);
        $l=$this->db()->getRow('SELECT name,description_short,description FROM '._DB_PREFIX_.'product_lang WHERE id_product='.$id.' AND id_shop='.$shop.' AND id_lang='.$lang,false);
        if(!$p||!$s||!$l)throw new Exception('Brak produktu lub tłumaczenia w tym sklepie: '.$id);
        $stockId=(int)StockAvailable::getStockAvailableIdByProductId($id,0,$shop);
        $st=$stockId?$this->db()->getRow('SELECT * FROM '._DB_PREFIX_.'stock_available WHERE id_stock_available='.$stockId,false):false;
        return ['product'=>$p,'shop'=>$s,'lang'=>$l,'stock'=>$st];
    }
    private function value($snap,$f){if($f==='quantity')return $snap['stock']?$snap['stock']['quantity']:null;foreach(['product','shop','lang'] as $g)if(array_key_exists($f,$snap[$g]))return $snap[$g][$f];throw new Exception('Pole nieznane.');}
    private function same($a,$b,$f){if($a===null&&$b===null)return true;return in_array($f,['price','weight','quantity','active'],true)?(string)$a!==''&&(float)$a===(float)$b:(string)$a===(string)$b;}
    private function saveJob($state,$payload){$json=json_encode($payload,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR);if(strlen($json)>14*1024*1024)throw new Exception('Za dużo danych podglądu; podziel plik.');$this->query("INSERT INTO "._DB_PREFIX_."orecsv_job (id_employee,id_shop,state,payload,date_add) VALUES (".(int)$this->context->employee->id.','.(int)$this->context->shop->id.",'".pSQL($state)."','".pSQL($json,true)."',NOW())");return (int)$this->db()->Insert_ID();}
    private function job($id,$lock=false){$r=$this->db()->getRow('SELECT * FROM '._DB_PREFIX_.'orecsv_job WHERE id_job='.(int)$id.' AND id_employee='.(int)$this->context->employee->id.' AND id_shop='.(int)$this->context->shop->id.($lock?' FOR UPDATE':''),false);if(!$r)throw new Exception('Nie znaleziono operacji.');$r['data']=json_decode($r['payload'],true,512,JSON_THROW_ON_ERROR);return $r;}
    public function prepare($file,$lang,$selected,$clear){
        $language=$this->lang($lang);$parsed=OreCsv::read($file,$language['iso_code'],$selected,$clear);$items=[];$errors=[];
        foreach($parsed['items'] as $ref=>$values){try{
            $matches=$this->db()->executeS("SELECT p.id_product FROM "._DB_PREFIX_."product p JOIN "._DB_PREFIX_."product_shop s ON s.id_product=p.id_product AND s.id_shop=".(int)$this->context->shop->id." WHERE p.reference='".pSQL($ref)."'",true,false);
            if(count($matches)!==1)throw new Exception(count($matches)?'Indeks niejednoznaczny':'Nie ma produktu — moduł nie tworzy nowych');
            $id=(int)$matches[0]['id_product'];$before=$this->snapshot($id,$lang);$changes=[];
            foreach($values as $f=>$v){
                if(in_array($f,['description','description_short'],true)&&(!Validate::isCleanHtml($v)||Tools::purifyHTML($v)!==$v)){
                    if(!Validate::isCleanHtml($v))throw new Exception('Niedozwolony HTML w '.$f);
                    // Validation only: do not silently rewrite HTML.
                }
                if($f==='name'&&!Validate::isCatalogName($v))throw new Exception('Nieprawidłowa nazwa.');
                if($f==='ean13'&&!Validate::isEan13($v))throw new Exception('Nieprawidłowy EAN.');
                if($f==='quantity'){
                    if(!$before['stock']||$before['stock']['depends_on_stock'])throw new Exception('Stan zarządzany magazynem lub brak rekordu stanu.');
                    if((int)$before['stock']['id_shop']!==(int)$this->context->shop->id)throw new Exception('Współdzielone stany multistore nie są obsługiwane.');
                    if($this->db()->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product_attribute WHERE id_product='.$id))throw new Exception('Produkt ma kombinacje — aktualizuj ich stany osobno.');
                }
                if(in_array($f,['weight','ean13'],true)&&(int)$this->db()->getValue('SELECT COUNT(*) FROM '._DB_PREFIX_.'product_shop WHERE id_product='.$id)>1)throw new Exception('EAN/waga są wspólne dla wielu sklepów. Ten import ich nie zmienia.');
                if(!$this->same($this->value($before,$f),$v,$f))$changes[$f]=$v;
            }
            $items[]=['id'=>$id,'reference'=>$ref,'before'=>$before,'changes'=>$changes];
        }catch(Exception $e){$errors[]=$ref.': '.$e->getMessage();}}
        return ['lang'=>(int)$lang,'iso'=>$language['iso_code'],'items'=>$items,'errors'=>$errors,'duplicates'=>$parsed['duplicates'],'mapping'=>$parsed['mapping']];
    }
    private function setFields($table,$where,$values){if(!$values)return;$set=[];foreach($values as $k=>$v)$set[]='`'.bqSQL($k)."`='".pSQL($v,true)."'";$this->query('UPDATE '._DB_PREFIX_.$table.' SET '.implode(',',$set).' WHERE '.$where);}
    public function applyJob($id){
        foreach(['product','product_shop','product_lang','stock_available','orecsv_job'] as $table){$engine=$this->db()->getValue("SELECT ENGINE FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME='".pSQL(_DB_PREFIX_.$table)."'");if(strtoupper((string)$engine)!=='INNODB')throw new Exception('Wymagany silnik InnoDB: '.$table);}
        $this->query('START TRANSACTION');try{
            $job=$this->job($id,true);$data=$job['data'];if($job['state']!=='preview'||$data['errors'])throw new Exception('Operacja nie jest gotowa do zapisu.');
            if(strtotime($job['date_add'])<time()-86400)throw new Exception('Podgląd starszy niż 24 godziny. Wczytaj plik ponownie.');
            $shop=(int)$this->context->shop->id;$lang=(int)$data['lang'];$updated=0;
            foreach($data['items'] as &$item){$pid=(int)$item['id'];if(!$item['changes'])continue;
                foreach(['product'=>'id_product='.$pid,'product_shop'=>'id_product='.$pid.' AND id_shop='.$shop,'product_lang'=>'id_product='.$pid.' AND id_shop='.$shop.' AND id_lang='.$lang] as $t=>$where)$this->db()->executeS('SELECT * FROM '._DB_PREFIX_.$t.' WHERE '.$where.' FOR UPDATE',true,false);
                if($item['before']['stock'])$this->db()->executeS('SELECT * FROM '._DB_PREFIX_.'stock_available WHERE id_stock_available='.(int)$item['before']['stock']['id_stock_available'].' FOR UPDATE',true,false);
                if($this->snapshot($pid,$lang)!==$item['before'])throw new Exception('Dane zmieniły się od podglądu: '.$item['reference'].'. Wczytaj CSV ponownie.');
                $v=$item['changes'];$this->setFields('product','id_product='.$pid,array_intersect_key($v,array_flip(['ean13','weight'])));
                $this->setFields('product_shop','id_product='.$pid.' AND id_shop='.$shop,array_intersect_key($v,array_flip(['price','active'])));
                $this->setFields('product_lang','id_product='.$pid.' AND id_shop='.$shop.' AND id_lang='.$lang,array_intersect_key($v,array_flip(['name','description','description_short'])));
                if(array_key_exists('quantity',$v))StockAvailable::setQuantity($pid,0,(int)$v['quantity'],$shop);
                $item['after']=$this->snapshot($pid,$lang);
                foreach($v as $f=>$want)if(!$this->same($this->value($item['after'],$f),$want,$f))throw new Exception('Błąd kontroli zapisu: '.$item['reference']);
                foreach($this->fields as $f=>$label)if(!array_key_exists($f,$v)&&!$this->same($this->value($item['before'],$f),$this->value($item['after'],$f),$f))throw new Exception('Nieoczekiwana zmiana pola '.$f);
                ++$updated;
            }unset($item);
            $data['updated']=$updated;$this->query("UPDATE "._DB_PREFIX_."orecsv_job SET state='applied',payload='".pSQL(json_encode($data,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR),true)."' WHERE id_job=".(int)$id);$this->query('COMMIT');
        }catch(Throwable $e){$this->db()->execute('ROLLBACK');throw $e;}
        Cache::clean('*');Product::flushPriceCache();Tools::clearSmartyCache();return $updated;
    }
    private function download($rows,$filename){if(headers_sent())throw new Exception('Nie można wysłać pliku — nagłówki HTTP zostały już wysłane.');header('Content-Type: text/csv; charset=utf-8');header('Content-Disposition: attachment; filename="'.$filename.'"');header('X-Content-Type-Options: nosniff');$h=fopen('php://output','wb');fwrite($h,"\xEF\xBB\xBF");if($rows){fputcsv($h,array_keys($rows[0]),';','"','');foreach($rows as $r)fputcsv($h,$r,';','"','');}fclose($h);exit;}
    private function exportRows($lang,$category){
        $iso=$this->lang($lang)['iso_code'];$shop=(int)$this->context->shop->id;
        $sql='SELECT p.id_product FROM '._DB_PREFIX_.'product p JOIN '._DB_PREFIX_.'product_shop s ON s.id_product=p.id_product AND s.id_shop='.$shop;
        if($category)$sql.=' WHERE EXISTS(SELECT 1 FROM '._DB_PREFIX_.'category_product cp WHERE cp.id_product=p.id_product AND cp.id_category='.(int)$category.')';
        $ids=$this->db()->executeS($sql.' ORDER BY p.id_product',true,false);$rows=[];foreach($ids as $id){$s=$this->snapshot($id['id_product'],$lang);$r=['reference'=>$s['product']['reference'],'iso_code'=>$iso];foreach($this->fields as $f=>$label)$r[$f==='price'?'price_net':$f]=$this->value($s,$f);$rows[]=$r;}return $rows;
    }
    private function formStart(){return '<form method="post" enctype="multipart/form-data"><input type="hidden" name="ore_token" value="'.$this->esc($this->token()).'">';}
    public function getContent(){
        try{$this->guard();}catch(Throwable $e){return $this->displayError($this->esc($e->getMessage()));}
        $html='';try{$action=Tools::getValue('ore_action');$lang=(int)Tools::getValue('ore_lang',$this->context->language->id);
            if($_SERVER['REQUEST_METHOD']==='POST'){
                if($action==='export')$this->download($this->exportRows($lang,(int)Tools::getValue('ore_category')),'ore-products-'.$lang.'.csv');
                if($action==='backup'){$j=$this->job((int)Tools::getValue('ore_job'));$rows=[];foreach($j['data']['items'] as $it){if(!$it['changes'])continue;$r=['reference'=>$it['reference'],'iso_code'=>$j['data']['iso']];foreach($this->fields as $f=>$label)$r[$f==='price'?'price_net':$f]=$this->value($it['before'],$f);$rows[]=$r;}$this->download($rows,'ore-backup-'.(int)$j['id_job'].'.csv');}
                if($action==='preview'){
                    $f=$_FILES['ore_file']??null;if(!$f||$f['error']!==UPLOAD_ERR_OK||!is_uploaded_file($f['tmp_name']))throw new Exception('Wybierz poprawny plik CSV.');
                    $fields=Tools::getValue('ore_fields',[]);if(!is_array($fields)||!$fields)throw new Exception('Wybierz pola do aktualizacji.');
                    $data=$this->prepare($f['tmp_name'],$lang,$fields,(bool)Tools::getValue('ore_clear'));$id=$this->saveJob('preview',$data);$html.=$this->renderPreview($id,$data);
                }
                if($action==='apply'){$n=$this->applyJob((int)Tools::getValue('ore_job'));$html.=$this->displayConfirmation('Zapisano i sprawdzono '.$n.' produktów. Kopia poprzednich danych jest w historii poniżej.');}
            }
        }catch(Throwable $e){$html.=$this->displayError($this->esc($e->getMessage()));}
        $langs='';foreach(Language::getLanguages(false) as $l)$langs.='<option value="'.(int)$l['id_lang'].'"'.((int)$l['id_lang']===(int)$this->context->language->id?' selected':'').'>'.$this->esc($l['name']).'</option>';
        $html.='<div class="panel"><h2>Import i eksport istniejących produktów</h2><p>Dopasowanie po indeksie reference. Moduł nie tworzy produktów i nie usuwa katalogu. Jeden plik / jeden język. CSV UTF-8, separator średnik, do 500 produktów i 10 MB na import.</p><p>Obsługuje CSV modułu, eksport SQL z nazwami PL/EN oraz pięć opisów Base.com. Opis Base trafia do opisu krótkiego, pozostałe cztery części do długiego.</p>'.$this->formStart().'<h3>1. Wczytaj i sprawdź CSV</h3><label>Język</label><select name="ore_lang">'.$langs.'</select><p><input type="file" name="ore_file" accept=".csv" required></p><p>Aktualizowane pola:</p>';
        foreach($this->fields as $f=>$label)$html.='<label style="display:block"><input type="checkbox" name="ore_fields[]" value="'.$f.'"'.(in_array($f,['description_short','description'])?' checked':'').'> '.$this->esc($label).'</label>';
        $html.='<p><label><input type="checkbox" name="ore_clear" value="1"> Puste komórki czyszczą opisy i EAN (domyślnie są pomijane)</label></p><p>Cena wyłącznie netto: price_net lub cena_detaliczna_netto. Kwota cena z Base nie jest automatycznie przeliczana. Kategorie, zdjęcia, kombinacje i reguły podatkowe nie są aktualizowane.</p><button class="btn btn-primary" name="ore_action" value="preview">Pokaż zmiany</button></form></div>';
        $html.='<div class="panel">'.$this->formStart().'<h3>Eksport CSV</h3><label>Język</label><select name="ore_lang">'.$langs.'</select><label>Kategoria</label><select name="ore_category"><option value="0">Wszystkie produkty</option>';
        $cats=$this->db()->executeS('SELECT id_category,name FROM '._DB_PREFIX_.'category_lang WHERE id_shop='.(int)$this->context->shop->id.' AND id_lang='.(int)$this->context->language->id.' ORDER BY name',true,false);foreach($cats as $cat)$html.='<option value="'.(int)$cat['id_category'].'">'.$this->esc($cat['name']).'</option>';
        $html.='</select><p><button class="btn btn-default" name="ore_action" value="export">Pobierz CSV</button></p></form></div>';
        $html.='<div class="panel"><h3>Historia i kopie przed zmianą</h3><p>Kopię można ponownie wczytać, zaznaczając tylko pola, które chcesz przywrócić. Usunięcie modułu nie kasuje historii.</p>';
        $jobs=$this->db()->executeS('SELECT id_job,state,date_add FROM '._DB_PREFIX_.'orecsv_job WHERE id_employee='.(int)$this->context->employee->id.' AND id_shop='.(int)$this->context->shop->id.' ORDER BY id_job DESC LIMIT 20',true,false);
        foreach($jobs as $j)$html.=$this->formStart().'<input type="hidden" name="ore_job" value="'.(int)$j['id_job'].'"><p>#'.(int)$j['id_job'].' — '.$this->esc($j['date_add']).' — '.$this->esc($j['state']).' <button class="btn btn-default" name="ore_action" value="backup">Pobierz poprzednie dane</button></p></form>';
        return $html.'</div>';
    }
    private function renderPreview($id,$data){$html='<div class="panel"><h3>Podgląd #'.(int)$id.'</h3><p>Produkty: '.count($data['items']).'. Pominięte identyczne powtórzenia: '.(int)$data['duplicates'].'.</p>';
        if($data['errors']){$html.='<div class="alert alert-danger">Popraw błędy i wczytaj plik ponownie:<ul>';foreach($data['errors'] as $e)$html.='<li>'.$this->esc($e).'</li>';$html.='</ul></div>';}
        foreach($data['items'] as $it){$html.='<details><summary>'.$this->esc($it['reference']).' — '.count($it['changes']).' zmienianych pól</summary>';foreach($it['changes'] as $f=>$v)$html.='<h4>'.$this->esc($this->fields[$f]).'</h4><div class="row"><div class="col-md-6"><b>Przed</b><pre style="max-height:200px;overflow:auto;white-space:pre-wrap">'.$this->esc($this->value($it['before'],$f)).'</pre></div><div class="col-md-6"><b>Po</b><pre style="max-height:200px;overflow:auto;white-space:pre-wrap">'.$this->esc($v).'</pre></div></div>';$html.='</details>';}
        if(!$data['errors'])$html.=$this->formStart().'<input type="hidden" name="ore_job" value="'.(int)$id.'"><p><button class="btn btn-success" name="ore_action" value="apply">Zapisz pokazane zmiany</button></p></form>';
        return $html.'</div>';
    }
}
