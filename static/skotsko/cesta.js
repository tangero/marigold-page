(() => {
  const bar = document.querySelector('.bar');
  const cover = document.querySelector('.cover');
  const progress = bar.querySelector('.progress');
  const where = bar.querySelector('.where');
  const articles = [...document.querySelectorAll('.chapter')];
  const menu = document.getElementById('menu');
  const toggle = bar.querySelector('.open-menu');
  const viewer = document.getElementById('viewer');
  const links = [...menu.querySelectorAll('li a')];
  let active, queued, inspection;
  function refresh() {
    queued = false;
    const top = window.scrollY;
    const dock = top > cover.offsetHeight - 80;
    bar.classList.toggle('docked', dock);
    inspection?.layout();
    const distance = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.max(0, Math.min(1, top / distance)) + ')';
    const current = articles.filter(article => article.getBoundingClientRect().top <= Math.min(190, innerHeight * .3)).pop();
    if (active !== current) {
      active = current;
      where.textContent = current?.dataset.name || 'Mapa cesty';
      for (const link of links) {
        if (link.hash === '#' + current?.id) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }
  function update() {
    if (!queued) requestAnimationFrame(refresh);
    queued = true;
  }
  window.addEventListener('scroll', update, {passive:true});
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  document.fonts?.ready.then(update);
  document.querySelectorAll('details').forEach(el => el.addEventListener('toggle', update));
  refresh();
  // Mapa, obsah i profil odkazují na stejné etapy.
  const plot = document.querySelector('.journey-plot');
  const height = plot.querySelector('.journey-height');
  const formatKm = new Intl.NumberFormat('cs-CZ', {maximumFractionDigits:1});
  const canHover = matchMedia('(hover: hover) and (pointer: fine)');
  const stages = [...document.querySelectorAll('.stage')];
  const stageData = new Map(stages.map(stage => [stage, JSON.parse(stage.querySelector('script').textContent)]));

  // Každý lom trasy má souřadnice v mapě a odpovídající index na výškovém profilu.
  // Délka čáry v mapě se při zjednodušení zatáček mění, proto počítáme po úsecích.
  function locate(route, index) {
    let i = 1;
    while (route[i][0] < index && i < route.length - 1) i++;
    const [a,x,y] = route[i-1], [b,x2,y2] = route[i];
    const t = (index - a) / (b - a);
    return [x + t * (x2-x), y + t * (y2-y)];
  }
  function mapLocator(map, chart, restore) {
    const source = map.querySelector('img');
    const width = Number(source.getAttribute('width'));
    const height = Number(source.getAttribute('height'));
    const caption = chart.closest('figure').querySelector('figcaption');
    const overviewMap = caption.classList.contains('journey-heading');
    let inset, fractionY;
    // Při čtení grafu může být vybraná část mapy už nad oknem.
    function makeInset() {
      const box = document.createElement('div');
      box.className = 'route-preview';
      box.inert = true;
      box.setAttribute('aria-hidden','true');
      const image = new Image(width,height);
      image.alt = '';
      image.src = source.src;
      box.append(image);
      if (overviewMap) {
        // Vektorové popisky přebírají styl originálu, čáry odkazují na jeho definice.
        const svg = map.querySelector('svg').cloneNode(true);
        svg.querySelectorAll('defs,.route-hit').forEach(el => el.remove());
        svg.querySelectorAll('a').forEach(el => {
          el.classList.remove('active');
          el.setAttribute('tabindex','-1');
        });
        box.append(svg);
      }
      map.append(box);
      return box;
    }
    function clear() {
      if (inspection !== locator) return;
      inspection = null;
      map.classList.remove('tracking');
      if (inset) inset.hidden = true;
      restore();
    }
    function layout() {
      const rect = chart.getBoundingClientRect();
      const top = bar.getBoundingClientRect().bottom + 14;
      if (!rect.height || rect.bottom < top || rect.top > innerHeight) return clear();
      const box = map.getBoundingClientRect();
      if (box.top + fractionY * box.height >= top + 24) {
        if (inset) inset.hidden = true;
        return;
      }
      if (!inset) inset = makeInset();
      const above = rect.top - top, below = innerHeight - rect.bottom - 14;
      const room = Math.max(above,below);
      const gap = above >= below ? 107 : 95;
      let h = Math.min(350, room - Math.min(gap,room * .4));
      // Na telefonu je mezi mapou a grafem ještě řádek s výškou a vzdáleností.
      if (!overviewMap && above >= below) {
        h = Math.min(h, Math.max(140, caption.getBoundingClientRect().top - top - 12));
      }
      const w = Math.min(innerWidth * .6, 322, h * width / height);
      inset.hidden = h < 85;
      inset.style.width = w + 'px';
      if (overviewMap && above >= below) {
        const a = caption.querySelector('h3').getBoundingClientRect().right;
        const b = caption.querySelector('dl').getBoundingClientRect().left;
        inset.style.left = b-a > w+30 ? (a+b-w)/2 + 'px' : '';
      } else inset.style.left = '';
      inset.style.top = above >= below ? top + 'px' : 'auto';
      inset.style.bottom = above >= below ? 'auto' : '14px';
    }
    function show(route,index) {
      if (inspection !== locator) inspection?.clear();
      inspection = locator;
      const [x,y] = locate(route,index);
      fractionY = y / height;
      map.style.setProperty('--route-x',100 * x / width + '%');
      map.style.setProperty('--route-y',100 * fractionY + '%');
      map.classList.add('tracking');
      layout();
    }
    const locator = {chart, show, clear, layout};
    return locator;
  }
  window.addEventListener('blur', () => inspection?.clear());
  document.addEventListener('keydown', e => { if (e.key === 'Escape') inspection?.clear(); });
  document.addEventListener('pointerdown', e => {
    if (inspection && !inspection.chart.contains(e.target)) inspection.clear();
  },true);
  const overview = mapLocator(document.querySelector('.map-inner'), plot, () => { height.hidden = true; });
  let kmFromStart = 0;
  for (const day of plot.querySelectorAll('.journey-day')) {
    const hash = day.hash;
    const matches = [...document.querySelectorAll('#trasa a[href="' + hash + '"]')];
    for (const link of matches) {
      const highlight = () => {
        const on = matches.some(a => a.matches(':focus-visible') || (canHover.matches && a.matches(':hover')));
        matches.forEach(a => a.classList.toggle('active', on));
      };
      for (const event of ['pointerenter','pointerleave','focus','blur']) link.addEventListener(event, highlight);
    }
    const stage = document.querySelector(hash + ' .profile-chart');
    const {overviewRoute} = stageData.get(stage.closest('.stage'));
    const points = stage.querySelector('polyline').points;
    const length = Number(stage.dataset.length);
    const start = kmFromStart;
    kmFromStart += length;
    day.addEventListener('pointermove', e => {
      if (!canHover.matches || e.pointerType !== 'mouse') return;
      const box = day.getBoundingClientRect();
      if (e.clientY > box.bottom || e.clientY < box.top) return overview.clear();
      const u = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
      const index = u * (points.numberOfItems - 1);
      const y = points.getItem(Math.round(index)).y;
      const altitude = Number(stage.dataset.limit) - y;
      const track = plot.getBoundingClientRect();
      const left = e.clientX - track.left;
      height.dataset.value = formatKm.format(start + u * length) + ' km  ·  ' + Math.round(altitude) + ' m n. m.';
      height.style.left = left + 'px';
      height.style.bottom = 100 * altitude / 600 + '%';
      height.classList.toggle('below', altitude > 180);
      height.style.setProperty('--snap', left < 88 ? '-12%' : track.right - e.clientX < 88 ? '-88%' : '-50%');
      height.hidden = false;
      overview.show(overviewRoute,index);
    });
    day.addEventListener('pointerleave', overview.clear);
    day.addEventListener('click', overview.clear);
  }
  if (!menu.showModal) return;
  toggle.setAttribute('aria-haspopup','dialog');
  toggle.setAttribute('aria-controls','menu');
  toggle.addEventListener('click', e => {
    e.preventDefault();
    menu.showModal();
  });
  menu.querySelectorAll('a').forEach(a => a.addEventListener('click', () => menu.close()));
  [viewer,menu].forEach(dialog => {
    dialog.querySelector('.close').addEventListener('click',() => dialog.close());
    dialog.addEventListener('click',e => {
      if(e.target === dialog) {
        const rect=dialog.getBoundingClientRect();
        if(e.clientX < rect.left || e.clientY < rect.top || e.clientX > rect.right || e.clientY > rect.bottom) dialog.close();
      }
    });
  });
  const pics = [...document.querySelectorAll('a.photo')];
  const display = viewer.querySelector('.full-photo');
  const album = pics.map(link => ({
    src: link.href, alt: link.querySelector('img').alt, info: link.dataset.info
  }));
  function prepareProfile(stage, profileIndices, dayRoute) {
    const chart = stage.querySelector('.profile-chart');
    const reading = stage.querySelector('.profile-reading');
    const cursor = chart.querySelector('.profile-cursor');
    const range = chart.querySelector('input');
    const curve = chart.querySelector('polyline').points;
    const length = Number(chart.dataset.length);
    const limit = Number(chart.dataset.limit);
    let photoIndex, photoTime;
    const restore = () => read(photoIndex,photoTime);
    const locator = mapLocator(stage.querySelector('.stage-paper'),chart,restore);
    function read(index, time) {
      cursor.hidden = index == null;
      if (cursor.hidden) {
        reading.textContent = 'Fotka mimo značenou trasu';
        range.value = 0;
        range.removeAttribute('aria-valuetext');
        return;
      }
      const position = index / (curve.numberOfItems - 1);
      const y = curve.getItem(index).y;
      const value = formatKm.format(length * position) + ' km  ·  ' + Math.round(limit - y) + ' m n. m.';
      cursor.style.left = (position * 100) + '%';
      cursor.style.setProperty('--alt', (y / limit * 100) + '%');
      reading.textContent = (time ? 'Fotka ' + time : 'Na trase') + '  ·  ' + value;
      range.value = index;
      range.setAttribute('aria-valuetext',value);
      if (time == null) locator.show(dayRoute,index);
    }
    range.hidden = reading.hidden = false;
    range.addEventListener('input', () => read(range.valueAsNumber));
    // Polohu bereme z celé šířky křivky. Nativní posuvník obslouží klávesnici.
    function inspect(e) {
      const box = chart.getBoundingClientRect();
      const u = Math.max(0, Math.min(1, (e.clientX - box.left) / box.width));
      read(Math.round(u * (curve.numberOfItems - 1)));
    }
    // Na telefonu čteme přímo souřadnici prstu, i když prohlížeč upraví místo kliknutí.
    function touchProfile(e) {
      if (e.touches.length === 1) inspect(e.touches[0]);
    }
    chart.addEventListener('touchstart', touchProfile, {passive:true});
    chart.addEventListener('touchmove', touchProfile, {passive:true});
    chart.addEventListener('pointerdown', e => {
      if (e.pointerType === 'touch' || !e.isPrimary || e.button !== 0) return;
      chart.setPointerCapture(e.pointerId);
      if (e.pointerType === 'mouse') range.focus({preventScroll:true});
      inspect(e);
    });
    // WebKit může po dotyku poslat ještě pohyb myši z jiné pozice.
    chart.addEventListener('pointermove', e => {
      if (e.pointerType === 'touch' || !e.isPrimary) return;
      if (chart.hasPointerCapture(e.pointerId) || (canHover.matches && e.pointerType === 'mouse')) inspect(e);
    });
    chart.addEventListener('pointerleave', e => {
      if (canHover.matches && e.pointerType === 'mouse') locator.clear();
    });
    chart.addEventListener('pointercancel',locator.clear);
    range.addEventListener('blur', locator.clear);
    return (n,time) => {
      locator.clear();
      photoIndex = profileIndices[n];
      photoTime = time;
      restore();
    };
  }
  const maps = [...document.querySelectorAll('.stage-zoom')].map(link => ({
    src: link.href, alt: link.closest('.stage-chart').querySelector('img').alt, info: link.dataset.info
  }));
  const frameBox = viewer.querySelector('.viewer-frame');
  const zoom = viewer.querySelector('.viewer-zoom');
  function setZoom(enabled) {
    frameBox.classList.toggle('magnified',enabled);
    zoom.setAttribute('aria-pressed',String(enabled));
    zoom.textContent = enabled ? 'Oddálit' : 'Přiblížit';
    if (enabled) {
      frameBox.tabIndex = 0;
      frameBox.scrollLeft = (frameBox.scrollWidth - frameBox.clientWidth)/2;
      frameBox.scrollTop = (frameBox.scrollHeight - frameBox.clientHeight)/2;
      frameBox.focus({preventScroll:true});
    } else {
      frameBox.removeAttribute('tabindex');
      frameBox.scrollTo(0,0);
    }
  }
  zoom.addEventListener('click',() => setZoom(!frameBox.classList.contains('magnified')));
  let drag;
  frameBox.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || !frameBox.classList.contains('magnified')) return;
    e.preventDefault();
    frameBox.setPointerCapture(e.pointerId);
    drag = [e.clientX+frameBox.scrollLeft, e.clientY+frameBox.scrollTop];
  });
  frameBox.addEventListener('pointermove', e => {
    if (drag) frameBox.scrollTo(drag[0]-e.clientX,drag[1]-e.clientY);
  });
  frameBox.addEventListener('lostpointercapture',() => {drag = null;});
  let index = 0, gallery = album, onChange;
  function show(n) {
    index = (n + gallery.length) % gallery.length;
    const item = gallery[index];
    setZoom(false);
    zoom.hidden = !item.src.endsWith('.svg');
    display.src = item.src;
    display.alt = item.alt;
    viewer.querySelector('.count').textContent = (index + 1) + '  /  ' + gallery.length;
    viewer.querySelector('.viewer-caption').textContent = item.info;
    if (onChange) onChange(index);
  }
  function openViewer(e,items,n,select) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    gallery = items;
    onChange = select;
    viewer.classList.toggle('map-view', items === maps);
    show(n);
    viewer.showModal();
  }
  pics.forEach((pic,i) => pic.addEventListener('click', e => openViewer(e,album,i)));
  stages.forEach((stage,day) => {
    const {points,images,profileIndices,dayRoute} = stageData.get(stage);
    const showPosition = prepareProfile(stage, profileIndices, dayRoute);
    const photo = stage.querySelector('.stage-photo');
    const preview = photo.querySelector('img');
    const chart = stage.querySelector('.stage-image');
    const layer = stage.querySelector('.stage-points');
    const pin = document.createElement('span');
    pin.className = 'stage-pin';
    layer.append(pin);
    const width = Number(chart.getAttribute('width'));
    const height = Number(chart.getAttribute('height'));
    const slider = stage.querySelector('.stage-controls input');
    const date = stage.querySelector('.stage-label time').dataset.day;
    const frames = images.map(([src,time,title,alt,stop,x,y]) =>
      ({src,time,title,alt,stop,x,y,info:date + '  ·  ' + time + '  ·  ' + title}));
    let active = slider.valueAsNumber - 1;
    const markers = points.map(([x,y,first],stop) => {
      const marker = document.createElement('button');
      marker.type = 'button';
      marker.style.left = (100 * x / width) + '%';
      marker.style.top = (100 * y / height) + '%';
      marker.className = 'stage-point';
      const note = frames[first].time + ' · ' + frames[first].title;
      marker.title = note;
      marker.setAttribute('aria-label',note);
      const group = frames.map((frame,i) => frame.stop===stop ? i : -1).filter(i => i>=0);
      marker.addEventListener('click', e => {
        // Při dotyku mohou mít sousední body společnou plochu.
        if (e.detail) {
          const box = layer.getBoundingClientRect();
          const px = (e.clientX-box.left)*width/box.width;
          const py = (e.clientY-box.top)*height/box.height;
          const distance = ([x,y]) => Math.hypot(x-px,y-py);
          const nearest = points.reduce((a,b) => distance(a)<distance(b) ? a : b);
          if (nearest !== points[stop]) {
            markers[points.indexOf(nearest)].click();
            return;
          }
        }
        const next = group[(group.indexOf(active)+1) % group.length];
        select(frames[active].stop===stop ? next : first);
      });
      layer.append(marker);
      return marker;
    });
    function select(n) {
      active = (n + frames.length) % frames.length;
      const frame = frames[active];
      showPosition(active,frame.time);
      pin.style.left = (100 * frame.x / width) + '%';
      pin.style.top = (100 * frame.y / height) + '%';
      slider.value = active + 1;
      slider.setAttribute('aria-valuetext',frame.time + ', ' + frame.title);
      stage.querySelector('.stage-index').textContent = (active+1) + ' / ' + frames.length;
      stage.querySelector('time').textContent = frame.time;
      stage.querySelector('h3').textContent = frame.title;
      markers.forEach((marker,i) => marker.setAttribute('aria-pressed',String(i===frame.stop)));
      photo.href = frame.src;
      photo.setAttribute('aria-label','Zvětšit fotografii. ' + frame.alt);
      preview.alt = frame.alt;
      if (preview.getAttribute('src') !== frame.src) preview.src = frame.src;
    }
    stage.querySelector('.stage-controls').hidden = false;
    stage.querySelector('.stage-back').addEventListener('click', () => select(active-1));
    stage.querySelector('.stage-forward').addEventListener('click', () => select(active+1));
    slider.addEventListener('input', () => select(slider.valueAsNumber-1));
    photo.addEventListener('click', e => openViewer(e,frames,active,select));
    stage.querySelector('.stage-zoom').addEventListener('click', e => openViewer(e,maps,day));
    chart.addEventListener('click', e => openViewer(e,maps,day));
    select(active);
    stage.classList.add('interactive');
  });
  viewer.querySelector('.previous').addEventListener('click', () => show(index - 1));
  viewer.querySelector('.next').addEventListener('click', () => show(index + 1));
  viewer.addEventListener('keydown', e => {
    if (frameBox.classList.contains('magnified') && e.target === frameBox) return;
    if (e.key === 'ArrowRight') show(index+1);
    if (e.key === 'ArrowLeft') show(index-1);
  });
  viewer.addEventListener('click', e => {
    if (e.target.closest('.viewer-in') === e.target) viewer.close();
  });
  let touch;
  viewer.addEventListener('touchstart', e => {
    touch = e.touches.length === 1 && !frameBox.classList.contains('magnified') ? e.touches[0] : null;
  }, {passive:true});
  viewer.addEventListener('touchend', e => {
    if (!touch || window.visualViewport?.scale > 1) return;
    const dx=e.changedTouches[0].clientX-touch.clientX;
    const dy=e.changedTouches[0].clientY-touch.clientY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)*1.6) show(index+(dx < 0 ? 1 : -1));
    touch=null;
  }, {passive:true});
})();
