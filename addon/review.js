function mount(opts) {
  window.mcTurn=opts.turn
  const start=performance.now()
  function attach(){
    if(window.mcTurn!==opts.turn)return
    const src=document.querySelector('#qa > .mc-source[data-turn="'+opts.turn+'"]')
    if(!src){if(performance.now()-start<10000)requestAnimationFrame(attach);return}
    const state=window.oddExam ||= {cards:[]}
    let item=state.cards[state.cards.length-1]
    if(!item||item.id!==opts.id){item={id:opts.id,flag:false,choice:'',offset:0};state.cards.push(item)}
    const index=state.cards.length
    if(opts.answer)item.seen=true
    const app=document.createElement('div')
    app.id='mc-app'
    app.innerHTML=`
    <header class="mc-row mc-top"><span class="mc-title">Medical College Admission Test - <span class="mc-brand">ODD JOBS</span><span class="mc-dots" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></span></span></header>
    <div class="mc-row mc-tools"><button data-mode="mc-mark"><span style="background:#ffef00;border:1px solid white">　</span> ▾ <u>H</u>ighlight</button><button data-mode="mc-cut">✐ <u>S</u>trikethrough</button><button class="mc-flag mc-push">⚐　<u>F</u>lag for Review</button></div>
    <div class="mc-row mc-pause"><button>Pause</button></div>
    <div class="mc-work"><section class="mc-pane mc-left"></section><section class="mc-pane mc-right"><b>Question ${index}</b><div class="mc-question"></div></section></div>
    <footer class="mc-row mc-bottom"><button class="mc-review"><u>R</u>eview Screen</button><span class="mc-push"></span>${opts.answer?['Again','Hard','Good','Easy'].map((x,i)=>'<button data-cmd="ease'+(i+1)+'">'+x+'</button>').join(''):'<button data-cmd="ans" title="Show answer"><u>N</u>ext ➜</button>'}</footer>
    <section class="mc-cover" hidden></section>`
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
    flag.onclick=()=>{item.flag=!item.flag;showFlag()}
    showFlag()
    function dialog(pause){
      cover.hidden=false
      cover.innerHTML='<h2 class="mc-cover-bar"></h2><div class="mc-cover-body"></div>'
      cover.firstChild.textContent=pause?'Paused':'Review Screen'
      const body=cover.lastChild
      if(!pause){
        const done=state.cards.filter(c=>c.choice||c.seen).length,flagged=state.cards.filter(c=>c.flag).length
        const sum=document.createElement('p')
        sum.textContent=state.cards.length+' questions  ·  '+done+' complete  ·  '+(state.cards.length-done)+' incomplete  ·  '+flagged+' flagged'
        const table=document.createElement('table')
        table.className='mc-table'
        table.innerHTML='<thead><tr><th>Name</th><th>Status</th><th>Flagged</th></tr></thead><tbody></tbody>'
        state.cards.forEach((c,i)=>{
          const tr=document.createElement('tr')
          if(i+1===index)tr.className='mc-current'
          for(const text of ['Question '+(i+1)+(i+1===index?'  (current)':''),c.choice?'Complete ('+c.choice+')':c.seen?'Complete':'Incomplete',c.flag?'⚑ Flagged':''])
            tr.insertCell().textContent=text
          table.tBodies[0].append(tr)
        })
        body.append(sum,table)
      }
      const back=document.createElement('button')
      back.textContent=pause?'Resume':'Back to question'
      back.onclick=()=>{cover.hidden=true}
      body.append(back);back.focus()
    }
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
        sel.removeAllRanges()
      }
    }
    for(const button of app.querySelectorAll('[data-cmd]'))button.onclick=()=>window.pycmd(button.dataset.cmd)
    // Exam-style Alt shortcuts, installed once; they act on whichever card is mounted.
    if(!window.mcKeys){
      window.mcKeys=true
      document.addEventListener('keydown',e=>{
        const root=document.querySelector('#mc-app')
        if(!root)return
        const open=root.querySelector('.mc-cover:not([hidden])')
        if(e.key==='Escape'&&open){e.preventDefault();open.querySelector('button')?.click();return}
        if(!e.altKey||e.ctrlKey||e.metaKey)return
        const target={KeyH:'[data-mode="mc-mark"]',KeyS:'[data-mode="mc-cut"]',KeyF:'.mc-flag',KeyR:'.mc-review',KeyN:'[data-cmd="ans"]'}[e.code]
        const btn=target&&root.querySelector(target)
        if(btn){e.preventDefault();e.stopPropagation();btn.click()}
      },true)
    }
    const input=q.querySelector('#typeans')
    if(input&&input.tagName==='INPUT')input.focus()
    else if(opts.answer)requestAnimationFrame(()=>q.querySelector('#answer')?.scrollIntoView({block:'nearest'}))
  }
  attach()
}
