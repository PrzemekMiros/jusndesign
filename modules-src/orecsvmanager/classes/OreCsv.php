<?php
/** CSV adapter, independent of PrestaShop. */
class OreCsv
{
    public static function read($file, $iso, array $fields, $clear = false)
    {
        if (!preg_match('/^[a-z]{2}$/', $iso)) throw new Exception('Nieprawidłowy język.');
        if (filesize($file) > 10 * 1024 * 1024) throw new Exception('Maksymalny rozmiar CSV: 10 MB.');
        $h = fopen($file, 'rb'); if (!$h) throw new Exception('Nie można odczytać CSV.');
        $header = fgetcsv($h, 0, ';', '"', '');
        if (!$header) throw new Exception('Pusty CSV.');
        $header[0] = preg_replace('/^\xEF\xBB\xBF/', '', $header[0]);
        if (count($header) !== count(array_unique($header))) throw new Exception('Powtórzone nagłówki CSV.');
        $aliases = [
            'reference'=>['reference','produkt_sku'],
            'name'=>['name','nazwa_'.$iso,'produkt_nazwa'],
            'description_short'=>['description_short','opis_krotki_'.$iso,'opis'],
            'description'=>['description','opis_pelny_'.$iso],
            'price'=>['price_net','cena_detaliczna_netto'],
            'quantity'=>['stan_magazynowy','quantity','ilosc'],
            'ean13'=>['ean13','produkt_ean'],
            'active'=>['aktywny_w_sklepie','active'],
            'weight'=>['weight','waga'],
        ];
        foreach ($fields as $f) if (!isset($aliases[$f]) || $f === 'reference') throw new Exception('Niedozwolone pole.');
        $mapped=[];
        foreach ($aliases as $key=>$names) foreach ($names as $n) if (in_array($n,$header,true)) { $mapped[$key]=$n; break; }
        $baseParts=['opis_dodatkowy_1','opis_dodatkowy_2','opis_dodatkowy_3','opis_dodatkowy_4'];
        $baseLong=count(array_intersect($baseParts,$header))===4;
        if ($baseLong && !isset($mapped['description'])) $mapped['description']='@base';
        if (!isset($mapped['reference'])) throw new Exception('Brak kolumny reference lub produkt_sku.');
        foreach ($fields as $f) if (!isset($mapped[$f])) throw new Exception('Brak kolumny dla pola: '.$f.'. Cena musi być netto (price_net).');
        if (in_array('quantity',$fields,true) && $mapped['quantity']==='quantity' && in_array('id_tax_rules_group',$header,true)) throw new Exception('Eksport SQL wymaga kolumny stan_magazynowy. Pole quantity z ps_product nie jest stanem do importu.');
        $items=[];$line=1;$duplicates=0;
        while (($cells=fgetcsv($h,0,';','"',''))!==false) {
            ++$line;if($cells===[null])continue;
            if(count($cells)!==count($header))throw new Exception('Niezgodna liczba kolumn w rekordzie '.$line);
            $r=array_combine($header,$cells);
            foreach($r as $v)if(!preg_match('//u',$v))throw new Exception('CSV musi być w UTF-8.');
            if(isset($r['iso_code']) && $r['iso_code']!==$iso)throw new Exception('Język CSV nie zgadza się z wybranym językiem.');
            $ref=trim($r[$mapped['reference']]);if($ref===''||strlen($ref)>64)throw new Exception('Brak lub za długi indeks w rekordzie '.$line);
            $values=[];
            foreach($fields as $f){
                $v=$mapped[$f]==='@base'?implode('<hr>',array_filter(array_map(function($k)use($r){return $r[$k];},$baseParts),function($v){return $v!=='';})):$r[$mapped[$f]];
                if($v==='') { if(!$clear)continue; if(!in_array($f,['description','description_short','ean13'],true))throw new Exception('Pusta wartość niedozwolona: '.$f.' / '.$ref); }
                if(in_array($f,['price','weight'],true)){ $v=str_replace(',','.',trim($v));if(!preg_match('/^\d+(?:\.\d{1,6})?$/',$v)||strlen($v)>18)throw new Exception('Nieprawidłowa liczba: '.$f.' / '.$ref); }
                if($f==='quantity'&&(!preg_match('/^-?\d+$/',$v)||abs((float)$v)>2147483647))throw new Exception('Nieprawidłowy stan / '.$ref);
                if($f==='active'&&!in_array($v,['0','1'],true))throw new Exception('Aktywność musi mieć wartość 0 lub 1.');
                if($f==='ean13'&&$v!==''&&!preg_match('/^\d{13}$/',$v))throw new Exception('EAN musi mieć 13 cyfr / '.$ref);
                if($f==='name'&&(trim($v)===''||mb_strlen($v)>128))throw new Exception('Nieprawidłowa nazwa / '.$ref);
                $values[$f]=$v;
            }
            if(isset($items[$ref])){if($items[$ref]!==$values)throw new Exception('Sprzeczne wiersze dla indeksu '.$ref);++$duplicates;}else $items[$ref]=$values;
            if(count($items)>500)throw new Exception('Maksymalnie 500 produktów na operację. Podziel plik.');
        }
        fclose($h);if(!$items)throw new Exception('Brak produktów.');
        return ['items'=>$items,'duplicates'=>$duplicates,'mapping'=>$mapped];
    }
}
