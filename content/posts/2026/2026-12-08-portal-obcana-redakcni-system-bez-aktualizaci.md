---
title: 'Portál občana napadli přes redakční systém, který stát tři roky neaktualizoval'
slug: portal-obcana-redakcni-system-bez-aktualizaci
author: Patrick Zandl
categories:
  - Kyberbezpečnost
  - Digitalizace
  - Politika
post_excerpt: 'Ředitel DIA přiznal, že redakce Portálu občana se od roku 2023 neaktualizovala. Z veřejných stop jde zjistit víc: běží na Strapi, do útoku byla dostupná z internetu a publikuje i nastavení aplikace.'
summary_points:
  - Útočník podepsaný jako Gothic Panda Enterprises přepsal v redakčním systému Portálu občana jediný společný text a vyřadil tak na dva dny tři státní služby včetně eDokladů.
  - Redakce běží na open-source CMS Strapi, podle ředitele DIA se neaktualizovala od roku 2023 a do útoku byla dostupná z internetu.
  - Stejná redakce publikuje i nastavení aplikace, včetně odkazů na přihlášení, což vysvětluje preventivní vypnutí eDokladů.
  - Podpis Gothic Panda je přejatá značka, s čínskou skupinou APT3 útok nikdo nespojil.
  - Premiér, který DIA koordinuje, k útoku mlčí.
thumbnail: https://www.marigold.cz/assets/portal-obcana-hacked-gothic-panda.webp
audio_url: ''
hide: false
---

_Je bezpečné dál svěřovat Portálu občana své doklady a datové schránky? Ředitel Digitální a informační agentury přiznal, že redakční systém portálu se od roku 2023 neaktualizoval a že k útoku přispěla chyba lidí od dodavatele. Fascinující je, že selhání státu v jednom z klíčových systémů digitalizace agend vlastně nikoho netrápí. Co se tedy vlastně stalo?_

***

## Co se stalo

V neděli 29. listopadu ráno se v záložce prohlížeče na přihlašovací stránce Portálu občana objevil nápis „HACKED BY GOTHIC PANDA ENTERPRISES“. Digitální a informační agentura (DIA, státní úřad, který od roku 2023 spravuje Portál občana a aplikaci eDoklady) portál vypnula a preventivně odstavila i Portál veřejné správy a eDoklady (zdroj: [DIA](https://www.dia.gov.cz/cs/aktuality/pokus-o-kyberneticky-utok-na-portal-obcana)). Slibovaný návrat „v pondělí ráno“ se nekonal, služby se vrátily až v úterý kolem deváté.

Dva dny tedy nešlo otevřít doklady v mobilu (pokud jste aplikaci nepřepnuli do režimu bez internetu, doklad platí offline 48 hodin, jak upozornilo [Živě](https://zive.cz/clanky/na-portal-obcana-zautocili-hackeri-indicie-ukazuje-na-cinu-dia-vypnula-i-edoklady/sc-3-a-244723/default.aspx)), nefungovaly výpisy z registrů ani přístup k datovým schránkám přes portál. Policie doporučila mít u sebe fyzický doklad. Týká se to hodně lidí: Portál občana měl podle DIA už v dubnu 2025 téměř 1,7 milionu registrovaných uživatelů (zdroj: [cnews.cz](https://www.cnews.cz/clanky/portal-obcana-i-edoklady-jsou-po-kyberutoku-stale-mimo-provoz-na-webu-je-podpis-cinskych-hackeru/)).

V úterý večer pak ředitel DIA Bohdan Urban v Událostech, komentářích řekl větu, kvůli které tenhle text píšu: „Dokonce jsme zjistili, že k té aktualizaci nedošlo od roku 2023.“ (zdroj: [ČT24](https://ct24.ceskatelevize.cz/clanek/domaci/utok-na-portal-obcana-umoznila-i-neaktualizace-casti-portalu-uvedl-reditel-dia-380130))

***

## Útočník přepsal jediný řádek

**Nápis v záložce vznikl překvapivě levně.** Titulek přihlašovací stránky se skládá ze dvou kusů: z názvu stránky („Přihlášení“) a z jednoho společného textu, který se zobrazuje na celém portálu („Portál občana“, v angličtině „Citizen Portal“). Oba kusy pocházejí z redakčního systému. Stačí přepsat ten jeden společný text a na přihlašovací stránce svítí „Přihlášení - HACKED BY GOTHIC PANDA ENTERPRISES“. Přesně tahle podoba kolovala v neděli na snímcích obrazovky.

![Záložka a výsledek vyhledávání s titulkem „Přihlášení - HACKED BY GOTHIC PANDA ENTERPRISES“ na adrese obcan.portal.gov.cz](/assets/portal-obcana-hacked-gothic-panda.webp)

To sedí na popis DIA: útočník podle ní „získal přístup do redakčního systému, ve kterém se spravuje obsah webu Portálu občana, a změnil v něm obsah některých stránek“ (zdroj: [Lupa](https://www.lupa.cz/aktuality/dulezite-statni-online-sluzby-nefunguji-resi-se-pokus-o-kyberneticky-utok/)).

Samotný nápis tedy nic nedokazuje o přístupu k vašim datům. Je to nejlevnější možné přepsání vzhledu webu (anglicky defacement). A přesto si vyžádalo dvoudenní odstávku tří státních služeb. Proč?

***

## Jak je Portál občana postavený

Z toho, co portál posílá do každého prohlížeče, se dá jeho stavba zrekonstruovat docela přesně. Má tři vrstvy:

**Redakce.** Na samostatné adrese běží open-source redakční systém [Strapi](https://strapi.io), oblíbený „bezhlavý“ (headless) CMS: systém na správu obsahu, který texty nezobrazuje sám, jen je připraví pro jinou aplikaci. Je v JavaScriptu a běží na Node.js.

**Publikace.** Ze Strapi se obsah vyexportuje do hotových datových souborů: stránky, překlady textů a nastavení aplikace.

**Aplikace.** Portál občana, který vidíte po přihlášení, je aplikace v Reactu, která si ty soubory stáhne a zobrazí. S vašimi daty pracuje přes vlastní, oddělené rozhraní a přihlašuje vás přes Identitu občana.

Oddělení redakce od dat je tedy zvenčí vidět, a tvrzení DIA, že útočník se k osobním údajům nedostal, je technicky obhajitelné. Ověřit ho nezávisle ale nejde. Zvenčí vidíte oddělené kanály, dovnitř serverů nevidíte.

**Kdo to celé staví?** Urban mluvil o chybě „pracovníků dodavatelských firem“, firmu ale nejmenoval. Registr smluv ukazuje, že provoz a vývoj Portálu veřejné správy, Portálu občana a eDokladů objednává státní podnik NAKIT (Národní agentura pro komunikační a informační technologie) u firmy Aricoma Systems. Poslední smlouva na „aplikační podporu provozu“ je z 5. října 2026 za cca 9,3 milionu korun (zdroj: [Hlídač státu](https://www.hlidacstatu.cz/Detail/39833925)). Jestli Aricoma spravuje i samotnou redakci a zda měla aktualizace ve smlouvě, z registru nevyplývá, podle vyjádření lidí obeznámených se zakázkou ovšem nikoliv. A podle zdrojů z trhu je za redakčním systémem a frontendem jiná firma, ale ani ta neměla provádět aktualizace. Prostě to nikdo neobjednal. Opakuje se tak situace s podceněnými aktualizacemi a upgrade jiných částí státní infrastruktury. (aktualizováno 9.12.2026) 

***

## Proč stát vypnul i eDoklady

Tady začíná část, o které DIA mlčí.

**Redakce publikuje i nastavení aplikace.** Ve stejných datech, ze kterých se vzal nápis v záložce, je i konfigurační soubor s 56 položkami. Mezi nimi je i adresa serveru, se kterým aplikace komunikuje při práci s vašimi daty, odkazy na přihlášení přes Identitu občana a do datových schránek a přepínač, který u dokladů zapíná zkušební data.

Kdo umí v redakci vydat nový text, umí potenciálně změnit i to, kam portál posílá vaše přihlášení. Phishing (podvodná stránka vylákávající přihlašovací údaje) přímo pod státní doménou je přesně ten scénář, kvůli kterému bych na místě DIA vypnul všechno, co na téhle konfiguraci visí, a nechal to celé otestovat.

Ale zase pozor na kategorická tvrzení. Nikdo neprokázal, že útočník konfiguraci měnil. Prokázaná je jen změna potřebná k nápisu. Urban tvrdí, že neunikla žádná uživatelská data, nic nebylo zašifrováno a infrastruktura neutrpěla finanční škodu (zdroj: [Seznam Zprávy přes AroundPrague](https://aroundprague.cz/en/news/czech-republic/czech-citizen-portal-hack-outdated-software-and-a-human-error-let-attackers-in)). Jestli útočník sáhl i na odkazy nebo adresy, DIA zatím neřekla.

***

## Redakce byla do útoku přístupná z internetu

**Tohle je podle mě nejsilnější zjištění celého pátrání.** Internetový archiv Wayback Machine si stránku redakčního systému uložil ještě 27. listopadu, dva dny před útokem. Na snímku je uvítací stránka „Welcome to your Strapi app“ s označením produkčního prostředí. Server redakce tedy odpovídal komukoli z internetu. Samotnou přihlašovací stránku administrace archiv nezachytil, ale ve standardním nastavení Strapi běží na stejném serveru, takže byla s velkou pravděpodobností dostupná také.

Dnes na stejné adrese dostanete odpověď, že zdroj je přístupný „only from approved networks“, tedy jen ze schválených sítí. Omezení přibylo někdy mezi 27. listopadem a 1. prosincem, nejspíš v reakci na útok. Administrace redakčního systému státního portálu rozhodně nemá být dostupná z celého internetu.

**A teď si znovu přečtěte Urbanova slova.** Druhou příčinou útoku byla podle něj „lidská chyba na úrovni administrace přístupu k části řešení“ (zdroj: [ČT24](https://ct24.ceskatelevize.cz/clanek/domaci/utok-na-portal-obcana-umoznila-i-neaktualizace-casti-portalu-uvedl-reditel-dia-380130)). Administrace otevřená do internetu místo schválených sítí by přesně odpovídala tomu, co popisuje.

***

## Kudy se útočník dostal dovnitř

DIA příčinu pojmenovala jen obecně: zastaralý systém a chyba lidí od dodavatele. Konkrétní cestu nezveřejnila a vyšetřování podle Urbana může trvat „desítky týdnů“. Z veřejných stop zbývají tři vysvětlení.

| | Hypotéza | Co pro ni mluví | Co by ji potvrdilo |
|---|---|---|---|
| 1 | Chyba lidí: ukradený nebo slabě chráněný účet, špatně nastavené přístupy | Potvrdil ji Urban jako jednu ze dvou příčin; redakce byla dostupná z internetu | Co přesně ta chyba byla, zda účty měly dvoufázové ověření |
| 2 | Zranitelnost zastaralého Strapi | Redakce bez aktualizace od roku 2023 musela běžet na řadě Strapi 4, pro kterou existuje kritická zranitelnost | Verze Strapi k 29. listopadu |
| 3 | Chyba v exportu obsahu do publikovaných souborů | Stejný výsledek by dal přepis hotových souborů | Urban mluví o průniku přímo do redakčního systému, proto nejméně pravděpodobné |

**K druhé hypotéze konkrétně.** Strapi 5 vyšel až v roce 2024, takže systém neaktualizovaný od roku 2023 musel běžet na řadě 4. Pro všechny verze od 4.0.0 až po 5.36.1 existuje kritická zranitelnost [CVE-2026-27886](https://github.com/strapi/strapi/security/advisories/GHSA-rjg2-95x7-8qmx), kterou Strapi zveřejnilo letos 13. května. Zjednodušeně řečeno umožňuje útočníkovi bez přihlášení vytáhnout z veřejného rozhraní kód pro obnovu hesla administrátora a převzít jeho účet. Oprava existuje jen ve verzi 5.37.0 a novějších. Pro řadu 4 žádná oprava nevyšla, a podpora řady 4 měla podle plánu, který Strapi oznámilo, skončit 18 měsíců po vydání pětky, tedy zhruba na jaře 2026. Kdo zůstal na čtyřce, neměl kam aktualizovat bez přechodu na novou verzi.

Redakce Portálu občana tedy byla podle všech dostupných údajů zranitelná touto chybou a k tomu vším, co Strapi opravilo za tři roky. Že útočník použil právě tuhle cestu, nikdo neprokázal. Pokud by DIA měla novější verzi, než jaká vyplývá z Urbanových slov, hypotéza padá.

**Nejpravděpodobnější scénář** (a zdůrazňuji, že jde o můj výklad): zastaralý redakční systém a jeho administrace přístupná z internetu dohromady dávají přímočarou cestu dovnitř. Obě složky DIA v obecné rovině přiznala a obě sedí na veřejné stopy.

Mimochodem, v diskusích se objevovala souvislost s říjnovou kritickou chybou v PHP. Ta sem nepatří, Strapi i aplikace portálu běží na JavaScriptu.

***

## Gothic Panda je přejatá značka

Gothic Panda je jedno z jmen čínské špionážní skupiny APT3, a v neděli to stačilo na titulky o čínských hackerech. Úřady ale nikoho neoznačily.

Stejný podpis „HACKED BY GOTHIC PANDA ENTERPRISES“ se o den dřív objevil na webu policie v Andoře a ve stejných dnech na portugalských úřadech (zdroj: [TechTimes](https://www.techtimes.com/articles/331801/20261130/czech-citizen-portal-cyberattack-chinese-spy-groups-name-also-defaced-andorra-police-site.htm)). Tři technologicky úplně odlišné weby, jeden podpis a šablona s portugalskými komentáři v kódu. Tak vypadá kampaň člověka nebo skupiny, která si půjčila strašidelné jméno. Zpravodajská operace, jejíž doménou jsou sofistikované útoky, by se sotva spokojila s přepsáním titulku přes zastaralý CMS. Ke stejnému závěru došly [Hospodářské noviny](https://archiv.hn.cz/c1-67966330-portal-obcana-pod-utokem-goticka-panda-napojena-na-cinu-u-nas-nejspise-neradila-utok-je-presto-zavazny) i Deník N.

Jméno na záložce je tvrzení útočníka o sobě. Důkazem není.

***

## Co dalšího je na portálu vidět

Dvě vedlejší zjištění, která s útokem nesouvisí, ale vypovídají o péči o provoz.

**Na produkčním serveru leží zdrojová mapa celé aplikace.** Zdrojová mapa (source map) je pomocný soubor pro vývojáře, ze kterého se dá zrekonstruovat původní zdrojový kód. U Portálu občana obsahuje kompletní kód aplikace, přes tři stovky souborů. Útočníkovi to ušetří spoustu práce při hledání slabých míst. Na produkci takový soubor být nemá. DIA o něm ví.

**Testovací prostředí jsou vidět ve veřejném certifikátu.** Certifikát, kterým se portál prokazuje prohlížečům, vyjmenovává i řadu testovacích a vývojových adres. Je to běžné, jen to ukazuje další plochu, kterou je potřeba hlídat. Jejich zabezpečení zvenčí nehodnotím a adresy tu neuvádím.

***

## Jak stát komunikoval

**Slovo „pokus“.** DIA v neděli oznámila „pokus o kybernetický útok“, přestože sama vzápětí potvrdila průnik do redakce a změnu obsahu. Pokus je v bezpečnosti něco, co ochrana zastaví. Tady nezastavila. Titulek oznámení na webu DIA později bez komentáře změnila na „Kybernetický útok na Portál občana“, v textu pod ním ale „pokus“ zůstal (zdroj: [DIA](https://www.dia.gov.cz/cs/aktuality/pokus-o-kyberneticky-utok-na-portal-obcana), stav k 8. prosinci).

**Dva dny bez informací.** Termín obnovy DIA nedodržela a aktualizace na webu neměly datum ani čas. Uživatelé, kteří portál otevřeli, neviděli žádnou stránku s vysvětlením. DIA se za to omluvila, zdůvodnila to zajištěním důkazů a slíbila, že příště bude informovat přímo na nedostupném portálu (zdroj: [Lupa](https://www.lupa.cz/aktuality/portal-obcana-i-edoklady-jsou-opet-dostupne-kvuli-utoku-nefungovaly-dva-dny/)).

První oznámení nicméně přišlo rychle, s omluvou, a preventivní vypnutí podle bezpečnostní firmy Eset ukazuje, že DIA incident brala vážně (zdroj: [Novinky](https://www.novinky.cz/clanek/internet-a-pc-bezpecnost-experti-napadeni-portalu-obcana-je-zavazne-40611229)). Urban pak v televizi řekl víc, než bývá u státních incidentů zvykem.

**Politici mlčí.** DIA od prosince 2025 koordinuje přímo premiér Andrej Babiš (zdroj: [iRozhlas](https://www.irozhlas.cz/zpravy-domov/babis-bude-koordinovat-digitalni-informacni-agenturu-ve-funkci-nahradi-ministra_2512181115_kvr)) a jeho vláda letos v březnu vyměnila ředitele DIA, Petra Kuchaře nahradil právě Bohdan Urban (zdroj: [Lupa](https://www.lupa.cz/aktuality/v-digitalizaci-ceska-dostane-prioritu-22-projektu-vybere-je-posilena-rada-vlady-v-cele-s-premierem-babisem/)). Ani po více než týdnu od útoku jsem od premiéra ani od ministra vnitra nenašel žádné vyjádření k tomuto útoku, zatímco na komentování superdávky (viz dále) si čas našel.

Buďme ale féroví. Redakce se neaktualizovala od roku 2023, takže většinu té doby vládla Fialova vláda a DIA koordinovali Ivan Bartoš (o něm vím, že na podfinancování státních projektů upozorňoval) a Marian Jurečka. Problém vznikl za minulé vlády. Současná ho za rok nenašla a nevyřešila. Což je ale podezřelé, protože fakt, že v rozpočtu nejsou peníze na provoz a údržbu státních informačních systémů, si musel někdo všimnout.

Do stejného týdne zapadají další dvě zprávy. Na ministerstvu práce skončil šéf IT Karel Trpkoš kvůli problémům superdávky a jejího systému Jenda (zdroj: [Lupa](https://www.lupa.cz/aktuality/karel-trpkos-konci-jako-vrchni-reditel-sekce-it-na-ministerstvu-prace-a-socialnich-veci/)) a plně digitální stavební řízení stát čeká až kolem let 2030 až 2031 (zdroj: [ISVS](https://www.isvs.cz/digitalizace-stavebniho-rizeni-nabira-dalsi-zpozdeni-plne-spusteni-stat-planuje-az-po-roce-2030/)). Superdávku premiér podle [Seznam Zpráv](https://www.seznamzpravy.cz/clanek/domaci-zivot-v-cesku-na-ministerstvu-konci-reditele-zodpovedni-za-pripravu-superdavky-322051) označil za „totálně zpackanou digitalizaci“. K útoku na portál, za jehož správce politicky odpovídá, se nevyjádřil. A digitalizovaného stavebního řízení se nedočkáme, nejlepší a nejsystematičtější pokus učinil Ivan Bartoš, za což byl po zásluze potrestán.

Co fascinuje mne? Bohorovné ticho, které se kolem toho rozhostilo. Zdá se, že nikoho netrápí, kam jsme se v digitalizaci českého státu dostali. Tři roky nikdo neaktualizoval. Dva týdny se to dalo v pohodě vymlčet.
