(() => {
  'use strict';
  const config = window.lightSyndicate;
  const $ = selector => document.querySelector(selector);
  const params = new URLSearchParams(location.search);
  const roster = config.artists.filter(a => a.approved !== false)
    .sort((a,b) => a.name.localeCompare(b.name, 'en', { sensitivity:'base', numeric:true }));
  const canBook = a => a.events !== false;
  const canSend = a => config.sendLight === true && a.sendLight !== false;
  const urlFor = a => 'artist.html?id=' + encodeURIComponent(a.id);
  const giftFor = a => 'send-light.html?artist=' + encodeURIComponent(a.id) + '#request';
  const crewBooking = 'index.html?request=festival#contact';

  // Preserve the original directory and video request links.
  if ($('#roster') && params.has('artist')) {
    location.replace('artist.html?id=' + encodeURIComponent(params.get('artist')));
    return;
  }
  if ($('#contact') && params.get('request') === 'video') {
    const requested = roster.find(a => a.id === params.get('artist') && canSend(a));
    location.replace(requested ? giftFor(requested) : 'send-light.html');
    return;
  }

  const enabled = /^G-[A-Z0-9]+$/.test(config.ga4) && location.protocol === 'https:';
  function track() { if (enabled) window.dataLayer.push(arguments); }
  if (enabled) {
    window.dataLayer = window.dataLayer || [];
    track('js', new Date());
    track('config', config.ga4);
    const tag = document.createElement('script');
    tag.async = true;
    tag.src = 'https://www.googletagmanager.com/gtag/js?id=' + config.ga4;
    document.head.append(tag);
  }

  function node(tag, text, className) {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    if (className) el.className = className;
    return el;
  }
  function link(label, href, className) {
    const a = node('a', label, className);
    a.href = href;
    return a;
  }
  function outside(label, href) {
    const a = link(label, href, 'subtle-link');
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    return a;
  }
  function button(label, className, handler) {
    const el = node('button', label, className);
    el.type = 'button';
    el.addEventListener('click', handler);
    return el;
  }
  function handleFor(artist) {
    const raw = (artist.handle || artist.links?.TikTok || '').trim();
    const got = /^(?:https:\/\/(?:www\.)?tiktok\.com\/@|@?)([\w.]+)\/?(?:[?#].*)?$/i.exec(raw);
    return got && !got[1].endsWith('.') ? got[1] : '';
  }
  const showLimit=4;
  function clipsFor(artist) {
    const slots = [...(artist.clips || [])];
    if (!slots[0]) slots[0] = artist.tiktok;
    const clips = [];
    const ids = new Set();
    for (let i=0;i<showLimit;i++) {
      const standard=i<artist.localShows
        ? 'assets/videos/artists/'+encodeURIComponent(artist.id)+'/0'+(i+1)+'.mp4'
        : '';
      const local=artist.files?.[i] || (!i && artist.video) || standard;
      const match = /^https:\/\/(?:www\.|m\.)?tiktok\.com\/@([\w.]+)\/video\/(\d{12,25})\/?(?:[?#].*)?$/i.exec(String(slots[i] || '').trim());
      const item={};
      if (match && !ids.has(match[2])) {
        ids.add(match[2]);
        item.id=match[2];
        item.url='https://www.tiktok.com/@'+match[1]+'/video/'+match[2];
      }
      if (local) {
        item.local=local;
        // Also accept a videos/ folder directly under the site root.
        if(standard && local===standard) item.alternate=standard.slice('assets/'.length);
        item.captions=artist.tracks?.[i] || (!i && artist.captions);
      }
      if (item.local || item.url) clips[i]=item;
    }
    return clips;
  }

  // A stable, artist-specific pattern, drawn locally until a portrait is supplied.
  // Reuse the same geometry at every size. No profile scraping or random avatars.
  let inkCount=0;
  function ink(id) {
    let seed = 2166136261;
    for (const c of id) seed = Math.imul(seed ^ c.charCodeAt(0), 16777619);
    const random = () => ((seed = Math.imul(seed,1664525) + 1013904223 >>> 0) / 4294967296);
    const petals = 2 + Math.floor(6 * random()), twist = .4 + random()*1.5;
    const start = random()*6, tilt = random()*1.15, warp = .28 + .46 * random();
    const radius = 49 + 17*random();
    const svg = document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','-105 -105 210 210');
    svg.setAttribute('aria-hidden','true');
    const palettes=[
      ['#50fff4','#757bff','#fb75fb'], ['#ffde7d','#ff5685','#b16dff'],
      ['#4799ff','#51fff3','#bdff82'], ['#ff4e8d','#ffba66','#fff2c9'],
      ['#b28cff','#48cafe','#68ffbc'], ['#67f0ff','#cb74ff','#ff609e']
    ];
    const palette=palettes[seed%palettes.length];
    const gradient=document.createElementNS(svg.namespaceURI,'linearGradient');
    gradient.id='ribbon-'+(++inkCount);
    gradient.setAttribute('x2','90%');gradient.setAttribute('y2','70%');
    palette.forEach((c,i)=>{
      const stop=document.createElementNS(svg.namespaceURI,'stop');
      stop.setAttribute('offset',i/2);
      stop.setAttribute('stop-color',c);
      gradient.append(stop);
    });
    svg.append(gradient);
    svg.style.setProperty('--halo',palette[1]+'55');
    function drawLine(d, opacity, width) {
      const el = document.createElementNS(svg.namespaceURI,'path');
      el.setAttribute('d',d);
      el.setAttribute('stroke','url(#'+gradient.id+')');
      el.setAttribute('stroke-width',width);
      el.setAttribute('opacity',opacity);
      el.setAttribute('fill','none');
      svg.append(el);
    }
    for (let i=0; i<23; i++) {
      const k=i/22, r=radius-20*k, s=93-r-15*(1-k);
      let d='';
      for(let j=0; j<=224; j++) {
        const u=j*Math.PI/112, v=u+start+(k-.5)*tilt;
        const w=(1-petals)*u + start + (k-.5)*twist;
        const x=r*Math.cos(v)+s*Math.cos(w), y=r*Math.sin(v)+s*Math.sin(w);
        const t=(1-warp/2)+warp/2*Math.cos(v*2+k*1.7);
        d+=(j?'L':'M')+(x*t).toFixed(1)+' '+y.toFixed(1);
      }
      drawLine(d,(i%7===0 ? 1 : .3+.38*Math.sin(k*Math.PI)).toFixed(2), i%7===0 ? 1.05 : .68);
    }
    return svg;
  }
  // Skip drawing patterns that are off screen or filtered out of the directory.
  const lazyArt = 'IntersectionObserver' in window && $('#roster') ? new IntersectionObserver(entries=>{
    for (const {target,isIntersecting} of entries) {
      if (!isIntersecting) continue;
      lazyArt.unobserve(target);
      target.append(ink(target.dataset.pattern));
    }
  },{rootMargin:'180px'}) : null;
  function portrait(artist) {
    const art = node('div','','portrait');
    if (artist.photo) {
      const img = node('img');
      img.loading = 'lazy';
      img.alt = artist.alt || '';
      const sources = [artist.photo,...(artist.photoFallbacks || [])];
      img.onerror = () => {
        if (sources.length) img.src=sources.shift();
        else img.replaceWith(ink(artist.id));
      };
      img.src = sources.shift();
      art.append(img);
    } else if (lazyArt) {
      art.dataset.pattern=artist.id;
      lazyArt.observe(art);
    } else art.append(ink(artist.id));
    return art;
  }

  function addTraits(parent,artist,linked=false) {
    const words=(artist.traits || []).filter(Boolean).slice(0,3);
    if (!words.length) return;
    const group=node('span','','traits');
    words.forEach(word=>group.append(linked?link(word,'artists.html?style='+encodeURIComponent(word)):node('span',word)));
    parent.append(group);
  }
  function tileLabel(artist) {
    const label=node('div','','card-label');
    label.append(node('strong',artist.name));
    if (artist.style) label.append(node('span',artist.style,'discipline'));
    addTraits(label,artist);
    return label;
  }
  // SVG controls stay readable without the template icon font.
  function icon(name) {
    const paths={
      tiktok:'<path fill="currentColor" stroke="none" d="M15.8 2c.23 3.13 2.03 5.02 5.2 5.22v3.62a9 9 0 0 1-5.2-1.7v6.02a6.67 6.67 0 1 1-6.67-6.67c.39 0 .79.04 1.17.11v3.75a3.08 3.08 0 1 0 1.82 2.81V2z"/>',
      instagram:'<rect x="2.7" y="2.7" width="18.6" height="18.6" rx="5.3"/><circle cx="12" cy="12" r="4.4"/><circle cx="17.6" cy="6.5" r="1.25" fill="currentColor" stroke="none"/>',
      book:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 2.8 2.7 5.1-5"/>',
      gift:'<path d="M4 11v10h16V11M2 7h20v4H2zM12 7v14M12 7C12 3 7.8 1 6.4 3 5 5 7 7 12 7Zm0 0c0-4 4.2-6 5.6-4 1.4 2-.6 4-5.6 4Z"/>',
      share:'<path d="M12 15V2m-5 5 5-5 5 5M6 10H4v11h16V10h-2"/>',
      play:'<path fill="currentColor" stroke="none" d="M6 4a1 1 0 0 1 1.5-.88l13 8a1 1 0 0 1 0 1.76l-13 8A1 1 0 0 1 6 20Z"/>',
      web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c5 5 5 13 0 18C7 16 7 8 12 3Z"/>'
    };
    const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
    el.setAttribute('viewBox','0 0 24 24');
    el.setAttribute('aria-hidden','true');
    el.classList.add('symbol');
    el.innerHTML=paths[name] || paths.web;
    return el;
  }

  // Draw a single native Instagram card on a profile. No third-party player on the grid.
  function mountInstagram(host, url, artist, caption) {
    const mount=node('div','','instagram-host');
    const fallback=node('div','','embed-backup');
    fallback.append(portrait(artist));
    const quote=node('blockquote','','instagram-media');
    quote.setAttribute('data-instgrm-permalink',url.replace('/reel/','/p/'));
    quote.setAttribute('data-instgrm-version','14');
    quote.append(outside(caption,url));
    mount.append(quote);
    host.replaceChildren(fallback,mount);
    host.classList.remove('loaded');
    // Only reveal a frame after Instagram has sized it. Keep the real link for blocked scripts.
    const observer=new MutationObserver(()=>{
      if (!mount.isConnected) {observer.disconnect();return;}
      const frame=mount.querySelector('iframe');
      if (!frame) return;
      frame.title=artist.name+' · '+caption;
      if (parseFloat(frame.getAttribute('height') || frame.style.height)>200) {
        host.classList.add('loaded');
        fallback.hidden=true;
        observer.disconnect();
      }
    });
    observer.observe(mount,{childList:true,subtree:true,attributes:true,attributeFilter:['height','style']});
    if (window.instgrm?.Embeds) window.instgrm.Embeds.process();
    else if (!document.getElementById('ig-script')) {
      const script=node('script');
      script.id='ig-script';
      script.async=true;
      script.src='https://www.instagram.com/embed.js';
      document.head.append(script);
    }
  }

  function reelList(artist) {
    return (artist.reels || []).slice(0,showLimit).map(item=>/^[\w-]{5,24}$/.test(item?.code||'')?item:null);
  }
  // Use the artist's own MP4 when present. Otherwise defer the platform
  // player until the visitor picks a performance.
  function performances(artist) {
    const reels=reelList(artist);
    const posts=clipsFor(artist);
    const entries=[];
    for(let i=0;i<showLimit;i++){
      const reel=reels[i];
      const post=posts[i];
      const code=reel?.code;
      const local=post?.local || '';
      if (!local && !code && (!post?.url || reels.length)) continue;
      const url=code?'https://www.instagram.com/reel/'+code+'/':post?.url;
      const title=artist.titles?.[i] || reel?.title || ['Artist’s pick','B-side','Encore','After hours'][i];
      const captions=post?.captions;
      entries.push({local,alternate:post?.alternate,code,url,title,captions,poster:artist.posters?.[i]});
    }
    return entries;
  }

  // Original light-trail cover art. No remote images or expiring thumbnails.
  function ribbonArt(index) {
    const ns='http://www.w3.org/2000/svg';
    const art=document.createElementNS(ns,'svg');
    art.setAttribute('viewBox','0 0 540 145');
    art.setAttribute('preserveAspectRatio','xMidYMid slice');
    art.setAttribute('aria-hidden','true');
    const stops=[['#ba94ff','#398bff','#6cfff7'],['#ff57d6','#ff5656','#ffcd68'],['#467aff','#2fffd3','#efffa0'],['#7263ff','#d48aff','#ff9fce']][index];
    const id='wave-'+index;
    const defs=document.createElementNS(ns,'defs');
    const g=document.createElementNS(ns,'linearGradient');
    g.id=id;
    g.setAttribute('x2','80%');g.setAttribute('y2','45%');
    stops.forEach((color,i)=>{
      const st=document.createElementNS(ns,'stop');
      st.setAttribute('offset',i*.5);st.setAttribute('stop-color',color);g.append(st);
    });
    defs.append(g);art.append(defs);
    for(let i=0;i<26;i++){
      const t=i/25;
      const path=document.createElementNS(ns,'path');
      const curves=[
        'M40 165 C200 '+(74-65*t)+' 236 '+(105+116*t)+' 340 '+(40+58*t)+' S492 '+(75-230*t)+' 586 '+(179-162*t),
        'M90 180 C273 '+(138-114*t)+' 422 '+(202-120*t)+' 467 '+(70+40*t)+' S284 '+(-18+144*t)+' 383 '+(20-89*t)+' S565 142 629 53',
        'M35 -5 C329 '+(210-142*t)+' 376 '+(-52+26*t)+' 448 '+(23+60*t)+' S324 '+(164+115*t)+' 371 '+(85+20*t)+' S507 '+(12-65*t)+' 605 71',
        'M26 163 C200 '+(190-72*t)+' 276 '+(-132+130*t)+' 373 '+(42+30*t)+' C459 '+(206-45*t)+' 521 '+(87-134*t)+' 458 '+(39-47*t)+' C391 '+(-10-24*t)+' 325 '+(178+38*t)+' 593 '+(81-72*t)
      ];
      path.setAttribute('fill','none');
      path.setAttribute('stroke','url(#'+id+')');
      path.setAttribute('stroke-width',i%6?'.94':'1.8');
      path.setAttribute('opacity',i%6?'.52':'.89');
      path.setAttribute('d',curves[index]);
      art.append(path);
    }
    return art;
  }

  async function sharePage(path, status) {
    const url=location.protocol==='file:'?path:new URL(path,location.href).href;
    try {
      if (location.protocol!=='file:' && navigator.share) {
        await navigator.share({title:document.title,url});
      } else {
        await navigator.clipboard.writeText(url);
        status.textContent='Link copied';
      }
    } catch(error) {
      if(error.name!=='AbortError') status.textContent=url;
    }
  }

  function profileMedia(artist,choose) {
    const group=node('section','','set-list');
    const options=performances(artist);
    if(!options.length) {
      const art=node('div','','performance');
      art.append(portrait(artist));group.append(art);
      if(artist.credit) group.append(node('small',artist.credit));
      return group;
    }
    group.append(node('h2','Featured shows','kicker'));
    const player=$('#performance-player'),screen=$('#show-screen'),links=player.querySelector('.player-links');
    const close=player.querySelector('button');
    const tiles=[];
    const playable=options.map((o,i)=>o.code||o.local?i:-1).filter(i=>i>=0);
    const note=node('span','','share-note');
    note.setAttribute('role','status');
    player.querySelector('.player-controls').after(note);
    const share=button('','circle',()=>sharePage(urlFor(artist)+'&show='+(current+1),note));
    share.title='Share show';
    share.setAttribute('aria-label',share.title);
    share.append(icon('share'));close.before(share);
    function unloadClip(){
      const video=screen.querySelector('video');
      if(video){
        video.pause();
        video.removeAttribute('src');
        video.load();
      }
      screen.replaceChildren();
    }
    let current=0;
    const step=delta=>chooseClip(playable[(playable.indexOf(current)+delta+playable.length)%playable.length]);
    function chooseClip(i) {
      current=(i+options.length)%options.length;
      const show=options[current];
      choose(current);
      note.textContent='';
      $('#show-name').textContent=show.title;
      if(!player.open) player.showModal();
      screen.className='';
      unloadClip();
      links.replaceChildren();
      function backup(){
        if(!player.open || options[current]!==show) return;
        if(show.url){
          const post=outside(show.code?'Watch on Instagram':'Watch on TikTok',show.url);
          post.setAttribute('aria-label','Watch '+show.title+(show.code?' on Instagram':' on TikTok'));
          post.prepend(icon(show.code?'instagram':'tiktok'));links.prepend(post);
        }
        if(show.code){
          screen.className='reel-stage';
          mountInstagram(screen,show.url,artist,show.title);
        } else {
          screen.replaceChildren(node('p','This video is unavailable.'));
        }
      }
      // The player is created only on selection. No video downloads on the directory
      // or idle profile, and no Instagram script for a working local file.
      if(show.local){
        const video=node('video');
        video.controls=video.playsInline=true;
        video.preload='metadata';
        video.setAttribute('aria-label',show.title+' by '+artist.name);
        if(show.poster) video.poster=show.poster;
        if(show.captions){
          const track=node('track');
          Object.assign(track,{kind:'captions',src:show.captions,srclang:'en',label:'English',default:true});
          video.append(track);
        }
        const sources=[show.local,show.alternate].filter(Boolean);
        function loadNext(){
          if(!screen.contains(video) || !player.open) return;
          const path=sources.shift();
          if(!path){backup();return;}
          video.src=path;
          // Keep the native controls usable when a shared link opens without a gesture.
          video.play().catch(()=>{});
        }
        video.addEventListener('error',loadNext);
        screen.append(video);
        loadNext();
      } else backup();
      if(playable.length>1) {
        const next=button('Next show','',()=>step(1));
        next.append(icon('play'));links.append(next);
      }
      player.scrollTop=0;
      close.focus({preventScroll:true});
    }
    options.forEach((item,i)=>{
      const inline=item.code || item.local;
      const tile=inline?button('','show-card',()=>chooseClip(i)):outside('',item.url);
      tile.className='show-card';
      tile.setAttribute('aria-label','Watch '+item.title+(inline?'':' on TikTok'));
      if(inline) tile.setAttribute('aria-haspopup','dialog');
      const title=node('strong',item.title);
      const symbol=node('span','','cue');
      symbol.append(icon('play'));
      tile.append(ribbonArt(i),symbol,title);
      if(!item.local) tile.append(icon(item.code?'instagram':'tiktok'));
      tiles.push(tile);group.append(tile);
    });
    if(artist.credit) group.append(node('small',artist.credit));
    close.addEventListener('click',()=>player.close());
    player.addEventListener('click',e=>{
      if(e.target!==player) return;
      const b=player.getBoundingClientRect();
      if(e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) player.close();
    });
    player.addEventListener('keydown',e=>{
      if(e.target.tagName==='VIDEO' || playable.length<2) return;
      if(e.key==='ArrowLeft') {e.preventDefault();step(-1);}
      if(e.key==='ArrowRight'){e.preventDefault();step(1);}
    });
    player.addEventListener('close',()=>{
      unloadClip();links.replaceChildren();
      choose(null);
      if(tiles[current]) tiles[current].focus({preventScroll:true});
    });
    const initial=Number(params.get('show'))-1;
    if(options[initial]?.code || options[initial]?.local) requestAnimationFrame(()=>chooseClip(initial));
    return group;
  }

  function connect(artist) {
    const el=node('section','','connect');
    const handle=handleFor(artist);
    const socials=node('div','','socials');
    const add=(label,url,type)=>{
      const a=outside(label,url);
      a.prepend(icon(type));
      socials.append(a);
      return a;
    };
    if (handle) add('TikTok','https://www.tiktok.com/@'+handle,'tiktok');
    for (const [label,url] of Object.entries(artist.links || {})) {
      if (label.toLowerCase()!=='tiktok' && /^https:\/\/[^\s]+$/i.test(url)) add(label,url,label.toLowerCase());
    }
    if (!socials.childElementCount) return null;
    const caption=node('h2','Connect');
    if (handle) caption.append(node('span','@'+handle));
    el.append(caption,socials);
    return el;
  }

  let results=roster;
  function card(artist) {
    const li = node('li');
    const tile = link('',urlFor(artist),'artist-card');
    const label = tileLabel(artist);
    const view=node('span','Quick view','view-profile');
    if ($('#spotlight')?.showModal) {
      tile.setAttribute('aria-haspopup','dialog');
      tile.addEventListener('click',event=>{
        if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        showArtist(artist);
      });
    }
    label.append(view);
    const cover=portrait(artist);
    cover.setAttribute('aria-hidden','true');
    const count=performances(artist).length;
    if (count) cover.append(node('span',count+(count===1?' show':' shows'),'clip-count'));
    tile.append(cover,label);
    li.append(tile);
    return li;
  }

  function directory(list) {
    const search = $('#search');
    if (!roster.length) {
      $('.tools').hidden=true;
      $('#empty').hidden=false;
      $('#empty').textContent='Artist profiles are on the way. You can still ask about booking the crew.';
      return;
    }
    const folded = s => s.normalize('NFKD').toLowerCase().replace(/[\u0300-\u036f]/g,'').replace(/[@\s._/-]/g,'');
    const entries = roster.map(a => ({
      artist:a, term:folded([a.name,...(a.aliases || []),handleFor(a),a.style || '',...(a.traits || []),(canBook(a) && a.area) || '',(a.links?.Instagram || '').split('/').filter(Boolean).pop() || ''].join('|')), tile:card(a)
    }));
    list.append(...entries.map(e => e.tile));
    const filter=$('#styles');
    const groups=Object.entries(config.styles || {});
    const names=new Set(groups.flatMap(([,terms])=>terms));
    const extra=[...new Set(roster.flatMap(a=>a.traits || []))].filter(t=>!names.has(t));
    if (extra.length) groups.push(['More',extra]);
    const words=groups.flatMap(([,terms])=>terms);
    const picked=new Set(params.getAll('style').filter(w=>words.includes(w)));
    const all=button('All styles','',()=>{picked.clear();render();});
    const buttons=words.map(word=>button(word,'',()=>{
      if (picked.has(word)) picked.delete(word); else picked.add(word);
      render();
    }));
    all.className='reset-styles';
    $('#count').before(all);
    all.hidden=!words.length;
    let offset=0;
    for (const [name,terms] of groups) {
      const parent=node('div','','filter-column');
      const title=node('h2',name);
      const row=node('div','','filter-options');
      row.append(...buttons.slice(offset,offset+terms.length));
      offset+=terms.length;
      parent.append(title,row);
      filter.append(parent);
    }
    filter.hidden=!words.length;
    function render() {
      const tokens=search.value.trim().split(/\s+/).map(folded);
      const query = folded(search.value);
      results=[];
      for (const {artist,term,tile} of entries) {
        const match=term.includes(query) || tokens.every(t=>term.includes(t));
        tile.hidden=!match || !Array.from(picked).every(w=>artist.traits?.includes(w));
        if (!tile.hidden) results.push(artist);
      }
      all.setAttribute('aria-pressed',String(!picked.size));
      buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(picked.has(words[i]))));
      const found=results.length;
      $('#count').textContent=found+(found===1?' artist':' artists');
      $('#empty').hidden=found>0;
      $('#empty').firstChild.textContent=picked.size?'No artists match these styles yet. ':'No artists match that search. ';
    }
    search.addEventListener('input',render);
    $('#empty button').addEventListener('click',()=>{picked.clear();search.value='';render();search.focus();});
    window.addEventListener('pageshow', render);
    render();
  }
  if ($('#roster')) directory($('#roster'));

  function profile(root) {
    const id = params.get('id') || params.get('artist');
    const artist = roster.find(a => a.id === id);
    if (!artist) {
      const missing = node('div','','not-found');
      missing.append(node('h1','Artist unavailable'), link('Explore the crew','artists.html','button'));
      root.append(missing);
      return;
    }
    const share=$('#share'), status=$('#share-status');
    share.hidden=false;
    share.prepend(icon('share'));
    share.addEventListener('click',()=>sharePage(urlFor(artist),status));
    document.title=artist.name+' | Light Syndicate';
    $('meta[property="og:title"]').content = document.title;
    const description = artist.bio || 'Find '+artist.name+' with Light Syndicate.';
    for (const el of document.querySelectorAll('meta[name="description"],meta[property="og:description"],meta[name="twitter:description"]')) el.content=description;
    $('meta[name="twitter:title"]').content = document.title;
    const info = node('div','','bio');
    const identity = node('div','','artist-heading');
    const text = node('div','','artist-title');
    text.append(node('div',artist.style || 'Light Syndicate','kicker'),node('h1',artist.name,artist.name.length>12?'long-name':''));
    if (artist.photo && (artist.links?.Instagram || performances(artist).length)) identity.append(portrait(artist));
    identity.append(text);
    info.append(identity);
    addTraits(info,artist,true);
    if (artist.bio) info.append(node('p',artist.bio));
    if (artist.area) info.append(node('p','Based in '+artist.area,'area'));
    const actions = node('div','','hero-actions');
    const action=(label,url,hint)=>{
      const item=node('div','','request-action');
      const anchor=link(label,url,actions.childElementCount?'button ghost':'button');
      anchor.setAttribute('aria-label',label+' · '+artist.name+' · '+hint);
      anchor.prepend(icon(label.startsWith('Book')?'book':'gift'));
      item.append(anchor,node('span',hint));
      actions.append(item);
    };
    if (canBook(artist)) action('Book the crew',crewBooking,'In person');
    if (canSend(artist)) action('Send a show',giftFor(artist),'Personal video');
    if (actions.childElementCount) info.append(actions);
    // Personal videos stay artist-specific. Events always go to the crew.
    if (canSend(artist)) $('.bar a[href="send-light.html"]').href=giftFor(artist);
    const follow=connect(artist);
    if (follow) info.append(follow);
    const stage=node('div','','profile-stage');
    const player=profileMedia(artist,index=>{
      const path=urlFor(artist)+(index===null?'':'&show='+(index+1));
      status.textContent='';
      if (/^https?:$/.test(location.protocol) && location.search!==path.slice(path.indexOf('?'))) {
        history.replaceState(null,'',path+location.hash);
      }
    });
    stage.append(info,player);
    root.append(stage);
    if (roster.length>1) {
      const n=roster.indexOf(artist);
      const next = roster[(n+1)%roster.length], prev = roster[(n+roster.length-1)%roster.length];
      const more = node('nav','','more');
      more.setAttribute('aria-label','More artists');
      for (const [a,caption] of [[prev,'Previous artist'],[next,'Next artist']]) {
        const entry = link('',urlFor(a));
        entry.append(node('small',caption),node('strong',a.name));
        more.append(entry);
      }
      root.append(more);
    }
  }
  if ($('#profile')) profile($('#profile'));

  // Stay within the visible search results when stepping through the dialog.
  const dialog=$('#spotlight');
  let current=0;
  function showArtist(artist) {
    current=results.indexOf(artist);
    const info=node('div','','artist-info');
    const title=node('h2',artist.name);
    title.id='artist-name';
    info.append(title);
    if (artist.style) info.append(node('strong',artist.style));
    addTraits(info,artist);
    if (canBook(artist) && artist.area) info.append(node('span',artist.area));
    const book=link('View profile',urlFor(artist),'button');
    if (performances(artist).length) book.prepend(icon('play'));
    info.append(book);
    const art=node('div','','performance');
    art.append(portrait(artist));
    const display=node('div','','media-box');
    display.append(art);
    $('#spot-body').replaceChildren(display,info);
    dialog.classList.add('has-media');
    $('.switcher').hidden=results.length<2;
    $('#position').textContent=(current+1)+' / '+results.length;
    $('#position').setAttribute('aria-label',artist.name+', '+(current+1)+' of '+results.length);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop=0;
  }
  if (dialog) {
    const step=delta=>{
      if (results.length>1) showArtist(results[(current+delta+results.length)%results.length]);
    };
    $('[data-close]').addEventListener('click',()=>dialog.close());
    $('[data-prev]').addEventListener('click',()=>step(-1));
    $('[data-next]').addEventListener('click',()=>step(1));
    dialog.addEventListener('keydown',e=>{
      if (e.key==='ArrowLeft') {e.preventDefault();step(-1);}
      if (e.key==='ArrowRight') {e.preventDefault();step(1);}
    });
    dialog.addEventListener('close',()=>$('#spot-body').replaceChildren());
    dialog.addEventListener('click',e=>{
      if (e.target!==dialog) return;
      const b=dialog.getBoundingClientRect();
      if (e.clientX<b.left || e.clientX>b.right || e.clientY<b.top || e.clientY>b.bottom) dialog.close();
    });
  }

  // Pull only brief scheduling and routing details into inbox subjects.
  function subjectFor(data) {
    const clean=(v,limit)=>String(v || '').replace(/[\x00-\x1f\x7f|<>\u2028\u2029]+/g,' ').replace(/\s+/g,' ').trim().slice(0,limit);
    const parts=['Light Syndicate'];
    if(data.inquiry==='festival'){
      parts.push('Booking',clean(data.event,56),clean(data.location,42),clean(data.dates,34));
    } else if(data.inquiry==='video'){
      parts.push('Send Light',clean(data.artist,55),data.deliverBy?'By '+clean(data.deliverBy,10):'');
    } else {
      parts.push('General inquiry');
    }
    return parts.filter(Boolean).join(' | ');
  }

  function prepareRequest(data,artists) {
    if(data.inquiry==='festival'){
      const guests=parseGuests(data.guests);
      if(guests===null) throw new Error('Enter the expected attendance as a whole number.');
      const plan=crewPlan(guests,data.format,data.areas,data.showHours);
      data.guests=guests||'Undecided';
      data.crewEstimate=plan?.estimate||'Discuss staffing';
      data.areas=({1:'1 area',2:'2 areas',3:'3 areas',many:'4+ or site-wide'})[data.areas]||'To confirm';
      data.coverage=plan?.scope||data.areas;
      if(plan && !plan.review){
        data.teamLayout=plan.detail;
        data.estimatedShows=plan.capacity;
        if(plan.workload) data.artistHours=plan.workload;
      }
      const hours=Number(data.showHours);
      data.showHours=[1,2,3,4].includes(hours)?hours+(hours===1?' hour':' hours')+' per day':
        data.showHours==='custom'?'Longer or split sets':'Flexible';
    } else if(data.inquiry==='video') {
      const person=artists.find(a=>a.id===data.artist && canSend(a));
      if(!person) throw new Error('Choose an available artist.');
      data.artistId=person.id;
      data.artist=person.name;
    }
    data._email={subject:subjectFor(data)};
    return data;
  }

  function attachForm(form,route,artists,reset) {
    const endpoint=/^https:\/\/submit-form\.com\/[\w-]+\/?$/.test(route)?route:'';
    const submit=form.querySelector('[type=submit]'), output=form.querySelector('output');
    const kinds={festival:'event_booking',general:'general_inquiry',video:'send_light'};
    const replies={
      festival:'Thanks. We’ll review your event details and follow up about availability.',
      general:'Thanks. Your message is with the crew.',
      video:'Thanks. We’ll check with the artist and follow up about price and timing.'
    };
    submit.disabled=!endpoint;
    form.addEventListener('input',()=>{output.textContent='';});
    form.addEventListener('submit',async e=>{
      e.preventDefault();
      if(!endpoint || submit.disabled) return;
      const values=Object.fromEntries(new FormData(form));
      values.inquiry=artists?'video':values.inquiry;
      let data;
      try {
        data=prepareRequest(values,artists);
      } catch (error) {
        output.textContent=error.message;
        return;
      }
      const type=data.inquiry;
      submit.disabled=true;
      form.inert=true;
      output.textContent='Sending…';
      let accepted=false;
      try {
        const response=await fetch(endpoint,{
          method:'POST',headers:{'Content-Type':'application/json',Accept:'application/json'},
          body:JSON.stringify(data)
        });
        accepted=response.ok;
      } catch { /* Retain the draft for a retry. */ }
      finally { form.inert=false; submit.disabled=false; }
      if(!accepted){
        output.textContent='Your request could not be sent. Your details are still here. Please try again.';
        return;
      }
      form.reset();
      reset(type);
      output.textContent=replies[type];
      // One lead per accepted request. No contact, artist or free-text fields.
      track('event','generate_lead',{lead_source:kinds[type]});
    });
  }

  function parseGuests(input){
    const raw=String(input || '').trim();
    if(!raw) return 0;
    if(!/^(?:\d{1,3}(?:,\d{3})+|\d+|\d+(?:\.\d{1,3})?k)$/i.test(raw)) return null;
    const n=/k$/i.test(raw)?Math.round(Number(raw.slice(0,-1))*1000):Number(raw.replace(/,/g,''));
    return Number.isSafeInteger(n) && n>0?n:null;
  }

  const rangeText=(min,max)=>min===max?String(min):min+'–'+max;
  // Estimate one team per simultaneously active area. A large crowd alone
  // doesn't tell us how many stages or lounges need their own crew.
  function crewPlan(guests,format,areas='',hours=''){
    const cfg=config.planning;
    const placeCount=Number(areas);
    const planning=areas==='many'||(!areas && guests>cfg.askAbove);
    if(planning){
      return {
        review:true, estimate:areas==='many'?'Custom crew plan':'Plan by area',
        detail:areas==='many'?'Tell us which stages or lounges run at the same time. We’ll plan the teams and shifts with you.':
          'For '+guests.toLocaleString('en-US')+' guests, choose how many areas need artists at the same time.',
        scope:areas==='many'?'Four or more areas or site-wide':'Layout to confirm',
        capacity:''
      };
    }
    if(!guests) return null;
    const count=[1,2,3].includes(placeCount)?placeCount:1;
    const scope=count===1?(areas?'1 area':'1 area to start'):count+' areas at once';
    const tier=config.crews.find(row=>guests/count<=row.upTo);
    let low,high,line;
    if(format==='Both'){
      const [seats,lo,hi]=tier.mixed;
      low=seats+lo; high=seats+hi;
      line=seats+' in the lounge and '+rangeText(lo,hi)+' roaming nearby.';
    } else if(format==='Roaming artists'){
      [low,high]=tier.roaming;
      line=rangeText(low,high)+(high===1?' artist moving':' artists moving')+' through the crowd.';
    } else if(format==='Light show lounge'){
      [low,high]=tier.lounge;
      line='One lounge with '+rangeText(low,high)+(high===1?' seated station.':' seated stations.');
    } else {
      low=Math.min(tier.roaming[0],tier.lounge[0]);
      high=Math.max(tier.roaming[1],tier.lounge[1]);
      line='A roaming team or a light show lounge.';
    }
    const min=count*low,max=count*high;
    if(max>roster.filter(canBook).length) return {
      review:true,scope,estimate:'Custom crew plan',capacity:'',
      detail:'We’ll review your layout, set times and available artists together.'
    };
    const timed=['1','2','3','4'].includes(String(hours));
    const duration=timed?Number(hours):1;
    const label=timed?' in '+duration+(duration===1?' hour':' hours'):' per hour';
    const scale=duration*60/cfg.minutesPerShow;
    const start=Math.min(guests,Math.floor(min*scale)),end=Math.min(guests,Math.floor(max*scale));
    const capacity=(start===end?'Up to ':'About ')+rangeText(start,end)+' one-on-one '+(end===1?'show':'shows')+label+'.';
    const estimate=rangeText(min,max)+(max===1?' artist':' artists');
    const detail=count>1?'Each area gets '+line[0].toLowerCase()+line.slice(1):line;
    const workload=timed?rangeText(min*duration,max*duration)+' per day, excluding travel and setup':'';
    return {min,max,scope,estimate,detail,capacity,workload,review:false};
  }

  function booking(form) {
    const f=form.elements, inquiry=f.inquiry, planner=$('#crew-planner');
    const hint=f.message.placeholder;
    const details=$('[data-fields="festival"]');
    const estimate=f.crewEstimate;
    const total=$('#crew-total'),scope=$('#crew-scope'),info=$('#crew-explain'),capacity=$('#crew-capacity');
    $('#pace-minutes').textContent=config.planning.minutesPerShow;
    function calculate(){
      const guests=parseGuests(f.guests.value);
      const plan=guests===null?null:crewPlan(guests,f.format.value,f.areas.value,f.showHours.value);
      const problem=guests===null?'Use a positive guest count, like 5,000 or 10k.':'';
      f.guests.setCustomValidity(problem);
      f.guests.setAttribute('aria-invalid',String(!!problem));
      $('#crew-result').classList.toggle('populated',!!plan);
      total.textContent=plan?plan.estimate:'How many artists?';
      scope.textContent=plan?.scope||'';
      scope.hidden=!scope.textContent;
      info.textContent=plan?plan.detail:problem||'Enter your daily attendance for a starting estimate.';
      capacity.textContent=plan?.capacity||'';
      capacity.hidden=!capacity.textContent;
      estimate.disabled=!plan;
      estimate.value=plan?.estimate||'';
    }
    if(params.get('request')==='general') inquiry.value='general';
    const drafts={festival:'',general:''};
    let previous='';
    function sync(){
      const type=inquiry.value, event=type==='festival';
      if(previous && type!==previous){
        drafts[previous]=f.message.value;
        f.message.value=drafts[type];
      }
      previous=type;
      planner.hidden=planner.disabled=details.hidden=details.disabled=!event;
      $('#contact-title').textContent=event?'Book the crew':'Get in touch';
      $('#contact-tag').textContent=event?'For festivals and events':'Light Syndicate';
      $('#message-label').textContent=event?'Event details':'Message';
      $('#booking-copy').hidden=!event;
      $('#general-copy').hidden=event;
      f.message.placeholder=event?hint:'How can we help?';
      form.querySelector('[type=submit]').textContent=event?'Send request':'Send message';
      form.querySelector('output').textContent='';
      if(event) calculate();
    }
    document.querySelectorAll('[data-intent]').forEach(a=>a.addEventListener('click',()=>{
      if(!form.inert){inquiry.value='festival';sync();}
    }));
    inquiry.addEventListener('change',sync);
    window.addEventListener('pageshow',sync);
    planner.addEventListener('input',calculate);
    planner.addEventListener('change',calculate);
    sync();
    attachForm(form,config.formspark,null,type=>{
      drafts.festival=drafts.general=previous='';
      $('#basis').open=false;
      inquiry.value=type;
      sync();
    });
  }
  if ($('#contact')) booking($('.inquiry'));


  function dedication(form) {
    const f=form.elements;
    function update() {
      const artist=f.artist.value && f.artist.selectedOptions[0]?.textContent;
      $('#dedicated-to').textContent=f.recipient.value.trim() || 'Someone special';
      $('#dedicated-by').textContent=artist?'With '+artist:'Light Syndicate';
      $('#dedicated-song').hidden=!f.song.value.trim();
      $('#dedicated-song').textContent=f.song.value.trim();
      const length=f.lengthPreference.value;
      $('#dedicated-length').hidden=length==='Artist’s choice';
      $('#dedicated-length').textContent=length;
    }
    form.addEventListener('input',update);
    form.addEventListener('change',update);
    form.addEventListener('reset',()=>requestAnimationFrame(update));
    window.addEventListener('pageshow',update);
    update();
  }

  function sendLight(form) {
    const artists=roster.filter(canSend);
    const select=form.elements.artist;
    const selected=artists.find(a=>a.id===params.get('artist'));
    if (!artists.length) {
      $('#gift-title').textContent='Requests are closed for now';
      $('#request .copy p').textContent='Check back for more personal light shows.';
      form.replaceWith(link('Meet the artists','artists.html','button ghost'));
      return;
    }
    const placeholder=new Option('Choose an artist','');
    placeholder.disabled=true;
    select.add(placeholder);
    artists.forEach(a=>select.add(new Option(a.name,a.id)));
    if (selected) select.value=selected.id;
    else if (params.has('artist')) {
      $('#artist-note').textContent='That artist isn’t taking requests. Please choose another artist.';
      $('#artist-note').hidden=false;
      select.value='';
    } else select.value=artists.length===1?artists[0].id:'';
    dedication(form);
    let preferred=select.value;
    select.addEventListener('change',()=>{
      preferred=select.value;
      $('#artist-note').hidden=true;
      if (location.protocol!=='file:') history.replaceState(null,'','?artist='+encodeURIComponent(select.value)+'#request');
    });
    const now=new Date();
    form.elements.deliverBy.min=new Date(now.getTime()-now.getTimezoneOffset()*60000).toISOString().slice(0,10);
    attachForm(form,config.sendLightFormspark,artists,()=>{
      select.value=preferred;
    });
  }
  if ($('#request')) sendLight($('#request .inquiry'));

  // Shared motion preference. Each canvas sleeps when outside the viewport.
  function initTrails(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const toggle = $('#motion');
    const book=$('#book-lights');
    const performance=book && showLights(book);
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let paused = reduced.matches, visible = true, frame = 0, last = 0, phase = 0;
    let x = 0, y = 0, goalX = 0, goalY = 0, width = 0, height = 0;
    const tau = Math.PI * 2;
    function paint() {
      const size = Math.min(width, height * 1.19);
      ctx.clearRect(0,0,width,height);
      ctx.save();
      ctx.translate(width/2 + x*size*.024, height/2 + y*size*.024);
      ctx.rotate(-.6 + .09*Math.sin(phase) + y*.13);
      const glow = ctx.createLinearGradient(-size*.42,0,size*.45,0);
      glow.addColorStop(0,'#ffffff03');
      glow.addColorStop(.18,'#4ff7ffc9');
      glow.addColorStop(.4,'#a29bff91');
      glow.addColorStop(.75,'#eec4ffba');
      glow.addColorStop(.9,'#ff6fc3ef');
      glow.addColorStop(1,'#ffffff09');
      ctx.strokeStyle = glow;
      for (let i=0; i<39; i++) {
        const t=i/38;
        const tilt=(t-.5)*(.5+.16*Math.sin(phase*.88) + .12*x);
        const rx=size*(.326+.172*t);
        const ry=size*(.165+.098*t+.019*Math.cos(phase+5*t));
        ctx.beginPath();
        ctx.ellipse(0,0,rx,ry,tilt,0,tau);
        ctx.globalAlpha=.12+.48*Math.pow(Math.sin(t*Math.PI),2);
        ctx.lineWidth=.83;
        ctx.stroke();
        if (i%8 !== 3) continue;
        // Five points trace the paths at subtly different speeds.
        const a = phase * (1.55 + t*.34) + t*.64 + (i < 19 ? Math.PI : 0);
        ctx.save();
        ctx.rotate(tilt);
        for(let j=0;j<12;j++){
          ctx.beginPath();
          ctx.ellipse(0,0,rx,ry,0,a-(j+1)*.04,a-j*.04+.001);
          ctx.globalAlpha=.8*Math.pow(1-j/12,2);
          ctx.lineWidth=1.3;
          ctx.strokeStyle='#fff';
          ctx.stroke();
        }
        ctx.globalAlpha=.95;
        ctx.shadowBlur=9;
        ctx.shadowColor='#fff';
        ctx.fillStyle='#fff';
        ctx.beginPath();
        ctx.arc(rx*Math.cos(a),ry*Math.sin(a),size<420 ? 1.75 : 2.7,0,tau);
        ctx.fill();
        ctx.restore();
      }
      ctx.restore();
    }
    function tick(now) {
      if (now-last>32) {
        phase+=Math.min(50,now-last)*.00036;
        last=now;
        x+=(goalX-x)*.11; y+=(goalY-y)*.11;
        paint();
      }
      frame=requestAnimationFrame(tick);
    }
    function update() {
      cancelAnimationFrame(frame);
      if (!paused && visible && !document.hidden) frame=requestAnimationFrame(tick);
      toggle.textContent='';
      toggle.classList.toggle('paused',paused);
      toggle.title=paused?'Play light effects':'Pause light effects';
      toggle.setAttribute('aria-label',toggle.title);
      if (performance) performance(paused);
    }
    new ResizeObserver(() => {
      const ratio=Math.min(2,devicePixelRatio || 1);
      width=canvas.clientWidth;
      height=canvas.clientHeight;
      canvas.width=Math.round(width*ratio);
      canvas.height=Math.round(height*ratio);
      ctx.setTransform(ratio,0,0,ratio,0,0);
      paint();
    }).observe(canvas);
    new IntersectionObserver(entries => { visible=entries[0].isIntersecting; update(); }).observe(canvas);
    canvas.parentElement.addEventListener('pointermove', e => {
      const b=canvas.getBoundingClientRect();
      goalX=2*(e.clientX-b.left)/b.width-1;
      goalY=2*(e.clientY-b.top)/b.height-1;
    });
    canvas.parentElement.addEventListener('pointerleave', () => { goalX=goalY=0; });
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change', () => { paused=reduced.matches; update(); });
    toggle.addEventListener('click', () => { paused=!paused; update(); });
    toggle.hidden=false;
    update();
  }
  // The two hands stay opposite each other around the mark. Each fingertip
  // has its own radius and phase so all ten points remain distinct.
  function showLights(canvas, gift=false) {
    const ctx=canvas.getContext('2d');
    if (!ctx) return null;
    let W=0,H=0,frame=0,elapsed=0,last=0,visible=false,paused=true;
    const tau=2*Math.PI;
    const colors=[
      ['#61ffde','#46eeff','#5abaff','#8584ff','#c792ff'],
      ['#ffcc73','#ff946c','#ff6b94','#fa59d4','#cf78ff']
    ];
    function paint(){
      if (!W || !H) return;
      ctx.clearRect(0,0,W,H);
      const t=elapsed*.00048, size=Math.min(W,H), turn=t+.15*Math.sin(t*.95);
      ctx.save();
      ctx.translate(W/2,H/2-(gift ? .063*size:0));
      ctx.globalCompositeOperation='lighter';
      ctx.lineJoin='round';
      ctx.lineCap='round';
      const radius=size*(gift ? .462:.452);
      for(let hand=0;hand<2;hand++) {
        for(let i=0;i<5;i++) {
          const k=(i-2)/2, color=colors[hand][i];
          const points=[];
          for(let j=0;j<=144;j++) {
            const s=j/144;
            let x,y;
            if (gift) {
              // Mirrored light ribbons follow the outline of a heart.
              const a=(hand?-1:1)*(Math.PI*.52+t+.073*k-s*tau*.97);
              const amp=radius*(.85+.119*k+.02*Math.sin(2*t+4*s));
              x=amp*Math.pow(Math.sin(a),3);
              y=-amp*(13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a))/16;
            } else {
              const a=turn+hand*Math.PI-1.03+k*.089-s*(4.84+.17*Math.sin(t*.64)+.16*k);
              const r=radius*(.098+(.776+.099*k+.021*Math.sin(t*1.3))*(1-s));
              x=r*Math.cos(a);
              y=r*Math.sin(a)*(.93+.055*Math.cos(t*.83))-.094*x;
            }
            points.push([x,y]);
          }
          ctx.strokeStyle=color;
          for(let n=11;n>=0;n--) {
            const start=n*12;
            ctx.beginPath();
            ctx.moveTo(...points[start]);
            for(let j=start+1;j<=start+12;j++) ctx.lineTo(...points[j]);
            const strength=Math.pow(1-n/12,1.5);
            ctx.lineWidth=3+strength*9;
            ctx.globalAlpha=.026+.045*strength;
            ctx.stroke();
            ctx.lineWidth=.6+strength*(gift?1.05:1.6);
            ctx.globalAlpha=(gift ? .09:.17)+.67*strength;
            ctx.stroke();
          }
          const [x,y]=points[0],r=Math.max(10,radius*.099);
          const aura=ctx.createRadialGradient(x,y,0,x,y,r);
          aura.addColorStop(0,'#fff');aura.addColorStop(.09,color);
          aura.addColorStop(.34,color+'65');aura.addColorStop(1,color+'00');
          ctx.globalAlpha=.97;
          ctx.fillStyle=aura;
          ctx.fillRect(x-r,y-r,r*2,r*2);
          ctx.fillStyle='#fff';
          ctx.beginPath();ctx.arc(x,y,Math.max(1.6,radius*.012),0,tau);ctx.fill();
        }
      }
      // Echo the four-point spark from the logo.
      const spark=radius*(gift ? .128:.083)*(1+.1*Math.sin(t*3));
      ctx.scale(spark,spark);
      ctx.fillStyle='#fff';
      ctx.shadowBlur=12;ctx.shadowColor=gift?'#ff84c9':'#99ceff';
      ctx.beginPath();ctx.moveTo(0,-1);
      ctx.quadraticCurveTo(.09,-.09,1,0);ctx.quadraticCurveTo(.09,.09,0,1);
      ctx.quadraticCurveTo(-.09,.09,-1,0);ctx.quadraticCurveTo(-.09,-.09,0,-1);
      ctx.fill();ctx.restore();
    }
    function tick(now){
      if(now-last>=33){
        elapsed+=Math.min(now-last,55);last=now;paint();
      }
      frame=requestAnimationFrame(tick);
    }
    function sync(){
      cancelAnimationFrame(frame);
      if(visible && !paused && !document.hidden) frame=requestAnimationFrame(tick);
    }
    new ResizeObserver(()=>{
      const d=Math.min(devicePixelRatio || 1,2);
      W=canvas.clientWidth;H=canvas.clientHeight;
      canvas.width=Math.round(W*d);canvas.height=Math.round(H*d);
      ctx.setTransform(d,0,0,d,0,0);paint();
    }).observe(canvas);
    new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(canvas);
    return value=>{paused=value;sync();};
  }
  if ($('#trails')) initTrails($('#trails'));
  if ($('#gift-lights')) {
    const toggle=$('#gift-motion');
    const light=showLights($('#gift-lights'),true);
    if(light) {
      const reduce=matchMedia('(prefers-reduced-motion: reduce)');
      let paused=reduce.matches;
      const update=()=>{
        toggle.classList.toggle('paused',paused);
        toggle.title=paused?'Play light effects':'Pause light effects';
        toggle.setAttribute('aria-label',toggle.title);
        light(paused);
      };
      reduce.addEventListener('change',()=>{paused=reduce.matches;update();});
      toggle.addEventListener('click',()=>{paused=!paused;update();});
      document.addEventListener('visibilitychange',update);
      toggle.hidden=false;
      update();
    }
  }
})();

