function mount(opts) {
  // Symbol, standard atomic weight (mass number of the most stable isotope in brackets), column, row.
  const PT='H,1.0,1,1;He,4.0,18,1;Li,6.9,1,2;Be,9.0,2,2;B,10.8,13,2;C,12.0,14,2;N,14.0,15,2;O,16.0,16,2;F,19.0,17,2;Ne,20.2,18,2;Na,23.0,1,3;Mg,24.3,2,3;Al,27.0,13,3;Si,28.1,14,3;P,31.0,15,3;S,32.1,16,3;Cl,35.5,17,3;Ar,39.9,18,3;K,39.1,1,4;Ca,40.1,2,4;Sc,45.0,3,4;Ti,47.9,4,4;V,50.9,5,4;Cr,52.0,6,4;Mn,54.9,7,4;Fe,55.8,8,4;Co,58.9,9,4;Ni,58.7,10,4;Cu,63.5,11,4;Zn,65.4,12,4;Ga,69.7,13,4;Ge,72.6,14,4;As,74.9,15,4;Se,79.0,16,4;Br,79.9,17,4;Kr,83.8,18,4;Rb,85.5,1,5;Sr,87.6,2,5;Y,88.9,3,5;Zr,91.2,4,5;Nb,92.9,5,5;Mo,96.0,6,5;Tc,(98),7,5;Ru,101.1,8,5;Rh,102.9,9,5;Pd,106.4,10,5;Ag,107.9,11,5;Cd,112.4,12,5;In,114.8,13,5;Sn,118.7,14,5;Sb,121.8,15,5;Te,127.6,16,5;I,126.9,17,5;Xe,131.3,18,5;Cs,132.9,1,6;Ba,137.3,2,6;La,138.9,3,9;Ce,140.1,4,9;Pr,140.9,5,9;Nd,144.2,6,9;Pm,(145),7,9;Sm,150.4,8,9;Eu,152.0,9,9;Gd,157.3,10,9;Tb,158.9,11,9;Dy,162.5,12,9;Ho,164.9,13,9;Er,167.3,14,9;Tm,168.9,15,9;Yb,173.0,16,9;Lu,175.0,17,9;Hf,178.5,4,6;Ta,180.9,5,6;W,183.8,6,6;Re,186.2,7,6;Os,190.2,8,6;Ir,192.2,9,6;Pt,195.1,10,6;Au,197.0,11,6;Hg,200.6,12,6;Tl,204.4,13,6;Pb,207.2,14,6;Bi,209.0,15,6;Po,(209),16,6;At,(210),17,6;Rn,(222),18,6;Fr,(223),1,7;Ra,(226),2,7;Ac,(227),3,10;Th,232.0,4,10;Pa,231.0,5,10;U,238.0,6,10;Np,(237),7,10;Pu,(244),8,10;Am,(243),9,10;Cm,(247),10,10;Bk,(247),11,10;Cf,(251),12,10;Es,(252),13,10;Fm,(257),14,10;Md,(258),15,10;No,(259),16,10;Lr,(266),17,10;Rf,(267),4,7;Db,(268),5,7;Sg,(269),6,7;Bh,(270),7,7;Hs,(269),8,7;Mt,(278),9,7;Ds,(281),10,7;Rg,(282),11,7;Cn,(285),12,7;Nh,(286),13,7;Fl,(289),14,7;Mc,(289),15,7;Lv,(293),16,7;Ts,(294),17,7;Og,(294),18,7'
  window.mcTurn=opts.turn
  const start=performance.now()
  function attach(){
    if(window.mcTurn!==opts.turn)return
    const src=document.querySelector('#qa > .mc-source[data-turn="'+opts.turn+'"]')
    if(!src){if(performance.now()-start<10000)requestAnimationFrame(attach);return}
    const state=window.oddExam ||= {cards:[]}
    let item=state.cards[state.cards.length-1]
    if(!item||item.id!==opts.id){item={id:opts.id,flag:!!opts.flagged,choice:'',offset:0};state.cards.push(item)}
    const index=state.cards.length
    // Blocks work like an exam section: a fixed number of questions on one clock.
    const size=Math.max(1,opts.block|0||59),limit=Math.max(1,+opts.minutes||95)*60000
    if(!state.first||index-state.first>=size){state.first=index;state.used=0;state.t0=Date.now();state.paused=false}
    const pos=index-state.first+1
    const block=()=>state.cards.slice(state.first-1)
    if(opts.answer)item.seen=true
    const app=document.createElement('div')
    app.id='mc-app'
    if(opts.skin)app.classList.add('mc-skin-'+String(opts.skin).replace(/[^a-z]/g,''))
    app.innerHTML=`
    <header class="mc-row mc-top"><span class="mc-title">Medical College Admission Test - <span class="mc-brand">ODD JOBS</span><span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></span><span class="mc-push mc-meta"><span class="mc-clock"></span><span class="mc-count">${pos} of ${size}</span></span></header>
    <div class="mc-row mc-tools"><button data-mode="mc-mark"><span style="background:#ffef00;border:1px solid white">　</span> ▾ <u>H</u>ighlight</button><button data-mode="mc-cut">✐ <u>S</u>trikethrough</button><button class="mc-ptab">⚛ Periodic <u>T</u>able</button><button class="mc-flag mc-push">⚐　<u>F</u>lag for Review</button></div>
    <div class="mc-row mc-pause"><button>Pause</button></div>
    <div class="mc-work"><section class="mc-pane mc-left"></section><section class="mc-pane mc-right"><b>Question ${pos}</b><div class="mc-question"></div></section></div>
    <footer class="mc-row mc-bottom"><button class="mc-review"><u>R</u>eview Screen</button><span class="mc-push"></span>${opts.answer?['Again','Hard','Good','Easy'].map((x,i)=>'<button data-cmd="ease'+(i+1)+'">'+x+'</button>').join(''):'<button data-cmd="ans" title="Show answer"><u>N</u>ext ➜</button>'}</footer>
    <section class="mc-cover" hidden></section>`
    // Extensions (such as Pro) listen for these events; nothing happens without one.
    const emit=(name,detail)=>document.dispatchEvent(new CustomEvent(name,{detail}))
    const get=s=>app.querySelector(s),left=get('.mc-left'),q=get('.mc-question'),cover=get('.mc-cover')
    const passage=src.querySelector('[data-passage],.mcat-passage')
    if(passage)left.append(passage)
    else if(opts.passage.trim())left.innerHTML=opts.passage
    if(item.passageMarks && left.innerHTML===item.original)left.innerHTML=item.passageMarks
    else item.original=left.innerHTML
    // Discrete questions use one full-width pane, like the real exam.
    if(!left.textContent.trim()&&!left.querySelector('img,svg,table'))get('.mc-work').classList.add('mc-solo')
    left.scrollTop=item.offset
    left.onscroll=()=>{if(app.isConnected)item.offset=left.scrollTop}
    q.append(...src.childNodes)
    src.append(app)
    left.scrollTop=item.offset
    // Plain A-D lines can be displayed as radio choices without rewriting media or math.
    const lines=q.innerText.split(/\n/).map(t=>t.trim()).filter(Boolean)
    const at=lines.findIndex(t=>/^A[.)]\s+/i.test(t))
    if(!opts.answer&&at>0&&lines.length-at>=2&&lines.length-at<=6&&
       !q.querySelector('img,svg,math,mjx-container,script,input,audio,video,button,a,.cloze,table')&&
       lines.slice(at).every((t,i)=>t.match(/^([A-F])[.)]\s+/)?.[1]==='ABCDEF'[i])){
      q.textContent=lines.slice(0,at).join(' ')
      lines.slice(at).forEach(line=>{
        const label=document.createElement('label')
        label.className='mc-opt'
        label.innerHTML='<input type="radio" name="mc-choice"><b>'+line[0]+'.</b><span></span>'
        label.lastChild.textContent=line.slice(2).trim()
        label.firstChild.checked=item.choice===line[0]
        label.firstChild.onchange=()=>item.choice=line[0]
        q.append(label)
      })
    }
    if(opts.answer&&item.choice){
      const choice=document.createElement('p')
      choice.textContent='Your choice: '+item.choice
      q.prepend(choice)
    }
    const flag=get('.mc-flag')
    const showFlag=()=>flag.setAttribute('aria-pressed',String(item.flag))
    flag.onclick=()=>{item.flag=!item.flag;showFlag();emit('mc-flag',{item,opts})}
    showFlag()
    function dialog(pause){
      cover.hidden=false
      cover.innerHTML='<h2 class="mc-cover-bar"></h2><div class="mc-cover-body"></div>'
      cover.firstChild.textContent=pause?'Paused':'Review Screen'
      const body=cover.lastChild
      if(pause&&!state.paused){state.used+=Date.now()-state.t0;state.paused=true}
      if(!pause){
        const cards=block(),done=cards.filter(c=>c.choice||c.seen).length,flagged=cards.filter(c=>c.flag).length
        const sum=document.createElement('p')
        sum.textContent=cards.length+' of '+size+' questions  ·  '+done+' complete  ·  '+(cards.length-done)+' incomplete  ·  '+flagged+' flagged'
        const table=document.createElement('table')
        table.className='mc-table'
        table.innerHTML='<thead><tr><th>Name</th><th>Status</th><th>Flagged</th></tr></thead><tbody></tbody>'
        block().forEach((c,i)=>{
          const tr=document.createElement('tr')
          if(i+1===pos)tr.className='mc-current'
          for(const text of ['Question '+(i+1)+(i+1===pos?'  (current)':''),c.choice?'Complete ('+c.choice+')':c.seen?'Complete':'Incomplete',c.flag?'⚑ Flagged':''])
            tr.insertCell().textContent=text
          table.tBodies[0].append(tr)
        })
        body.append(sum,table)
      }
      const back=document.createElement('button')
      back.textContent=pause?'Resume':'Back to question'
      back.onclick=()=>{
        cover.hidden=true
        if(pause&&state.paused){state.t0=Date.now();state.paused=false}
      }
      body.append(back);back.focus()
    }
    function table(){
      cover.hidden=false
      cover.innerHTML='<h2 class="mc-cover-bar mc-pt-bar">Periodic Table<button>Close</button></h2><div class="mc-cover-body"><div class="mc-pt"></div></div>'
      const grid=cover.querySelector('.mc-pt')
      PT.split(';').forEach((e,i)=>{
        const [sym,mass,x,y]=e.split(','),cell=document.createElement('div')
        cell.className='mc-el'
        cell.style.gridArea=y+'/'+x
        cell.innerHTML='<small>'+(i+1)+'</small><b>'+sym+'</b><small>'+mass+'</small>'
        grid.append(cell)
      })
      const btn=cover.querySelector('button')
      btn.onclick=()=>{cover.hidden=true}
      btn.focus()
    }
    get('.mc-ptab').onclick=table
    get('.mc-pause button').onclick=()=>dialog(true)
    get('.mc-review').onclick=()=>dialog(false)
    for(const btn of app.querySelectorAll('[data-mode]')){
      btn.onmousedown=e=>e.preventDefault()
      btn.onclick=()=>{
        const sel=getSelection()
        if(!sel.rangeCount||sel.isCollapsed)return
        const range=sel.getRangeAt(0)
        const area=[left,q].find(x=>x.contains(range.commonAncestorContainer))
        if(!area)return
        const walker=document.createTreeWalker(area,NodeFilter.SHOW_TEXT)
        const nodes=[]
        while(walker.nextNode())if(range.intersectsNode(walker.currentNode))nodes.push(walker.currentNode)
        const parts=nodes.map(node=>[node,node===range.startContainer?range.startOffset:0,node===range.endContainer?range.endOffset:node.length])
        for(const [node,a,b] of parts){
          if(b<=a)continue
          const parent=node.parentElement
          if(parent.classList.contains(btn.dataset.mode)){parent.replaceWith(...parent.childNodes);continue}
          const r=document.createRange()
          r.setStart(node,a);r.setEnd(node,b)
          const mark=document.createElement('span');mark.className=btn.dataset.mode;r.surroundContents(mark)
        }
        if(area===left)item.passageMarks=left.innerHTML
        emit('mc-mark',{area,part:area===left?'passage':opts.answer?'back':'front',opts})
        sel.removeAllRanges()
      }
    }
    for(const button of app.querySelectorAll('[data-cmd]'))button.onclick=()=>window.pycmd(button.dataset.cmd)
    const tick=()=>{
      const el=document.querySelector('#mc-app .mc-clock')
      if(!el)return
      const st=window.oddExam,used=st.used+(st.paused?0:Date.now()-st.t0),left=Math.max(0,st.limit-used)
      const t=Math.ceil(left/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),sec=t%60
      el.textContent=(st.label||'Time Remaining')+': '+(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(sec).padStart(2,'0')
      el.classList.toggle('mc-low',left<300000)
    }
    state.limit=limit
    state.label=opts.clockLabel||''
    tick()
    if(!window.mcClock)window.mcClock=setInterval(tick,1000)
    // Exam-style Alt shortcuts, installed once; they act on whichever card is mounted.
    if(!window.mcKeys){
      window.mcKeys=true
      document.addEventListener('keydown',e=>{
        const root=document.querySelector('#mc-app')
        if(!root)return
        const open=root.querySelector('.mc-cover:not([hidden])')
        if(e.key==='Escape'&&open){e.preventDefault();open.querySelector('button')?.click();return}
        if(!e.altKey||e.ctrlKey||e.metaKey)return
        const target={KeyH:'[data-mode="mc-mark"]',KeyS:'[data-mode="mc-cut"]',KeyF:'.mc-flag',KeyR:'.mc-review',KeyN:'[data-cmd="ans"]',KeyT:'.mc-ptab'}[e.code]
        const btn=target&&root.querySelector(target)
        if(btn){e.preventDefault();e.stopPropagation();btn.click()}
      },true)
    }
    emit('mc-mount',{app,item,opts,left,q})
    const input=q.querySelector('#typeans')
    if(input&&input.tagName==='INPUT')input.focus()
    else if(opts.answer)requestAnimationFrame(()=>q.querySelector('#answer')?.scrollIntoView({block:'nearest'}))
  }
  attach()
}
