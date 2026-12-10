---
title: 'Když zákon přepíšete do jazyka Lean'
slug: prepsani-zakona-do-lean
author: Patrick Zandl
categories:
  - Legislativa
  - Digitalizace
  - Politika
post_excerpt: 'Může to být zajímavé mezioborové cvičení, když praktiky ze světa IT převedete někam jinam. Například do světa práva. To vezmete zákon, přepíšete jej do jazyka Lean a pak jej proženete simulací. Co by se mohlo být špatně?'
thumbnail: https://www.marigold.cz/assets/zakon-lean.png
audio_url: ''
hide: false
---

_Může to být zajímavé mezioborové cvičení, když praktiky ze světa IT převedete někam jinam. Například do světa práva. To vezmete zákon, přepíšete jej do jazyka Lean a pak jej proženete simulací. Co by se mohlo být špatně?_

***

Dneska jsem si řekl, že bych zašel na takovou právnickou párty no a protože právu moc nerozumím, tak jsem si řekl, že si to maličko osvěžím. To jako obyčejnej ajťák nemůžete udělat líp, než když si Sbírku Zákonů převedete do Leanu. Já vím, že Lean jakožto programovací jazyk znáte, ale v čem je ta legrace? 

V tom, že zákon je (měl by být) deterministický zápis jazyka, taktéž i programovací jazyk. No a Lean umožňuje jednoduchý zápis matematických důkazů. Oproti tomu zákon je vlastně program psaný češtinou: podmínky, výjimky, vzorce a odkazy mezi paragrafy. Jenže lidem snadno uteče ta čeština. Počítačům deterministický kód neuteče. Zvláště, když jim k tomu postavím kompilátor, který hned vidí, co nesedí. Například, že se odkazuje někam, kde nic není, nebo někde deklarujete jednu proměnnou a jinde ji nadeklarujete jinak. To dává takové ty nesrozumitelnosti typu „neví se, jak to je, rozhodne ústavní soud“. 

To je samozřejmě, jak každý ajťák ví, naprostá kravina, Ústavní soud nemá co rozhodovat, takový zdroják se vrací předkladateli, protože nelintuje. No a když nejde spustit, tak se co? Tak se nespouští. Tady se ale asi právníci šprajcou a namítnou, že zákon záměrně může mít nějakou volnost, ale ta volnost tam má mít důvod, který by neměl být „abychom si nakradli“, ale spíš „nevíme, jak se to vyvrbí“, takže by bylo dobré, kdyby byla nějak popsatelná a nemohlo se místo B stát A. 

Zatím to bylo jen cvičení v psaní kompilátorů. A teď, kde začíná legrace. Máte spustitelný kód a s ním můžete modelovat, co se stane, když. Protože ten zákon je s něčím předložený a to se tvrdí jako důvod. A to je pravá chvíle pro [MiroFish](https://github.com/666ghj/MiroFish) (či moji Hypatu v mém případě), tedy nástroj, který umožňuje rozsáhlejší simulace. Vstupní data nahráváte z ČSÚ a EU-SILC, nahráváte tedy popis celé české společnosti v číslech. Nad tím modelem spustíte Lean přepis zákona. A sledujete, co to v té vaší digitální společnosti dělá. 

Takže jsem poprototypoval malý kompilátor, který bere zákony a převádí je do Lean 4, abych viděl, jak to sedí. Tak například jsem si vzal zákon č. 151/2025 Sb., o dávce státní sociální pomoci. Lidově se mu říká superdávka, teď je kvůli ní rušno, protože se vyhazuje jeho digitalizátor (nemyslím, že kvůli Leanu, prostě mu to nefachá). Lean dává přesná pravidla, ČSÚ dává lidi, MiroFish jim dává chování.

Dejme si pár závěrů tak, jak mi je systém vyplivnul, ať si umíte představit, o čem mluvím. Faktická poznámka ke slovu Útes - tak se označuje stav, kdy drobná změna na jedné straně (zvýšení příjmu o 1 Kč např) znamená skokovou změnu na jiné veličině (například pokles dávky o 1000 Kč).

1. Kalkulačka MPSV počítá jinak než text zákona. Podle § 40 odst. 1 se pracovní bonus vyplácí, jen když je aspoň jedna jiná složka dávky vyšší než nula. Kalkulačka tuhle podmínku vynechává. Ze 24 případů s ní model podle zákona souhlasí v 17, model bez té podmínky ve všech 24. Je to nejcennější zjištění pilotu a jinde jsem ho nenašel.
2. Kdyby platil text zákona, měli by pracující s levným bydlením útes. O korunu vyšší příjem by je připravil o celý pracovní bonus. Týká se to všech vlastníků bytů v každém z 77 okresů: jednotlivec by naráz ztratil 138–1 825 Kč, pár bez dětí 2 094–4 019 Kč. Nájemník, který platí celý okresní normativ, útes nemá.
3. Na hranici 1,43násobku životního minima se dávka mění skokem oběma směry. Rodině se dvěma dětmi o korunu vyšší příjem přidá 1 000 Kč, osamělému rodiči 1 320 Kč. Jednotlivci s drahými energiemi naopak 460 Kč ubere.
4. Po 4. narozeninách dítěte klesne dávka o 530 až 4 250 Kč měsíčně, pokud druhý rodič zůstává doma a nepracuje. Snížení platí až od dalšího období, ne v den narozenin.
5. Část předpokladů z původního plánu neobstála. Chybějící ořez nulou v § 36 v praxi nevadí. 

![Takhle vypadá výstup analýzy](https://www.marigold.cz/assets/zakon-lean.png)

Pár problémů zůstává... 

Převod zákonu na Lean není mechanická kompilace. Je to do určité míry interpretace. Implicitní předpoklady, odkazy na jiné zákony, EU právo, „obecně známé“ věci, správní praxi, to všechno se tam promítá. A rozhodujete to při přepisu. Čím víc je ten kompilátor automatický, tím víc rizika, že formalizujete svou interpretaci, ne zákon. Čím víc je manuální, tím méně škáluje. To byl dosti podstatný zádrhel pilotu, ale dá se s tím vypořádat. 

Asi chápete, kam tím mířím. Jestli chcete studovat práva, tak se bez teorie kompilátorů, matematických důkazních jazyků a kurzu Claude Code nebo Antigravity (mají Pro tarif pro studenty na rok zdarma!) dobrým právníkem za 10 let nebudete. Pokud jste právník, zajímá vás to a nerozumíte ani zbla tomu, co jsem tady napsal, tak tenhle článek copy&paste do Claude Code do té části, kde je vlevo nahoře ikonka </> a řekněte mu _„tohle chci postavit, pojďme spolu vyřešit, jak“_. Užijete si hezké svátky a ještě se něco naučíte. A skleničku si se mnou dejte večer.   

Inspirovat se [kanadským přístupem můžete zde](https://github.com/richardsondx/lean-canadian-law). 

PS: Drobná nevýhoda zvědavosti při práci s AI je, že se vám nechce spát, protože to zbytečně bere moře času, co se dalo využít jinak.   

PPS: Já si samozřejmě uvědomuju, že chování společnosti je jiné, než u roje agentů, například chvíli trvalo vysvětlit si se simulací, že nemůžeme očekávat přesnou znalost zákona a schopnost vypočítat si ty útesy u lidí, kteří do něj spadají, což výrazně mění způsob chování.
