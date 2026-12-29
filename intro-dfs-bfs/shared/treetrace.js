// Step-through animations of a binary search tree being walked: DFS (pre / in / post order) and BFS.
// Markup inside a slide (or any page):
//   <div class="tt" data-mode="walk|dfs|bfs|race" ...></div>
//   data-values="8,10,3,14,6,1,13,7,4"  numbers added to the BST in this order (default: the lecture's tree)
//   data-order="in"            dfs: which order to start on; data-orders="in,pre,post" shows a picker
//   data-pick="none,pre,in,post"  walk: the "write it down" picker (first = start)
//   data-code="no"             bfs: hide the code (picture-only version)
//   data-targets="10,7,13"     race: the values to search for
// Keys while its slide is showing: N next, B back, K play/pause. Buttons do the same.
// The presenter window gets a matching box (Back / Next / Play / Reset + the caption).
// Every order here is produced by running the traversal on the tree, the same way dfs.py / orders.py / bfs.py do.
;(function () {
  const isPresenter = new URLSearchParams(location.search).has('presenter')
  const CH = new BroadcastChannel('tt:' + location.pathname)
  const PAD = new BroadcastChannel('codepad:' + location.pathname)
  const DEFAULT = [8, 10, 3, 14, 6, 1, 13, 7, 4]
  const SPEEDS = { '½×': 2600, '1×': 1500, '2×': 750 }

  const css = `
  .tt { --ink:#1b2230; --muted:#5b6577; --blue:#2552c9; --green:#13795b; --red:#c8372d; --yel:#ffd666;
        --mono:'JetBrains Mono', ui-monospace, monospace; display:flex; flex-direction:column; gap:12px; min-height:0; flex:1; }
  .tt .tt-main { flex:1; min-height:0; display:grid; gap:22px; }
  .tt .tt-col { display:flex; flex-direction:column; min-height:0; min-width:0; }
  .tt h4 { margin:0 0 8px; font:600 16px var(--mono); color:var(--muted); letter-spacing:.04em; text-transform:uppercase; }
  .tt .tt-code { background:var(--ink); color:#e9edf5; border-radius:10px; padding:12px 0; font:var(--codefont, 19px)/1.5 var(--mono); flex:1; overflow:hidden; }
  .tt .ln { display:flex; padding:0 14px; border-left:5px solid transparent; transition:background .25s; white-space:pre; }
  .tt .ln i { width:30px; flex:none; color:#6b7a96; font-style:normal; text-align:right; margin-right:16px; }
  .tt .ln.on { background:rgba(255,214,102,.22); border-left-color:var(--yel); }
  .tt .ln.gap i, .tt .ln.gap span { color:#6b7a96; }
  .tt .ln .k { color:#c586c0 } .tt .ln .f { color:#dcdcaa } .tt .ln .s { color:#ce9178 } .tt .ln .n { color:#b5cea8 } .tt .ln .c { color:#6a9955 }
  .tt .tt-treebox { flex:1; min-height:0; background:#fff; border:2px solid var(--ink); border-radius:12px; position:relative; overflow:hidden; }
  .tt svg { width:100%; height:100%; display:block; }
  .tt .edge { stroke:#9aa5b8; stroke-width:4; transition:stroke .3s, stroke-width .3s; }
  .tt .edge.path { stroke:var(--blue); stroke-width:8; }
  .tt .node > circle { fill:#fff; stroke:var(--ink); stroke-width:4; transition:fill .3s, stroke .3s, stroke-width .3s; }
  .tt .node > text { font:700 30px var(--mono); fill:var(--ink); text-anchor:middle; dominant-baseline:central; }
  .tt .node.wait > circle { stroke:var(--blue); stroke-width:7; fill:#e4ebfb; }
  .tt .node.done > circle { fill:#d7f0e4; stroke:var(--green); }
  .tt .node.cur > circle { fill:var(--yel); stroke:#b07d00; stroke-width:7; }
  .tt .node.found > circle { fill:#ffcf3f; stroke:var(--green); stroke-width:9; }
  .tt .node .badge { opacity:0; transition:opacity .3s; }
  .tt .node.done .badge, .tt .node.found .badge { opacity:1; }
  .tt .badge circle { fill:var(--green); stroke:none; }
  .tt .badge text { font:700 19px var(--mono); fill:#fff; text-anchor:middle; dominant-baseline:central; }
  .tt .stub circle { fill:none; stroke:#c3cad6; stroke-width:2.5; stroke-dasharray:5 5; transition:stroke .3s; }
  .tt .stub line { stroke:#d5dbe5; stroke-width:2.5; stroke-dasharray:5 5; }
  .tt .stub text { font:600 17px var(--mono); fill:var(--red); text-anchor:middle; opacity:0; transition:opacity .3s; }
  .tt .stub.on circle { stroke:var(--red); stroke-width:4; fill:#fde2e0; }
  .tt .stub.on text { opacity:1; }
  .tt .band rect { fill:#f3f6fb; }
  .tt .band.on rect { fill:#fff6cf; }
  .tt .band text { font:600 17px var(--mono); fill:#8b95a8; }
  .tt .trail { fill:none; stroke:#e0582f; stroke-width:5; stroke-linecap:round; stroke-linejoin:round; opacity:.55; }
  .tt .ant { fill:#e0582f; stroke:#fff; stroke-width:4; transition:transform .45s ease-in-out; }
  .tt .side-dot { fill:none; }
  .tt .tt-out { display:flex; align-items:center; gap:10px; min-height:52px; flex-wrap:wrap; }
  .tt .tt-out b { font:600 16px var(--mono); color:var(--muted); margin-right:4px; }
  .tt .chip { font:700 24px var(--mono); background:#d7f0e4; border:2px solid var(--green); color:var(--ink); border-radius:8px; padding:4px 12px; }
  .tt .chip.new { animation:tt-pop .4s ease-out; }
  .tt .chip.ghost { background:none; border-style:dashed; color:#aab3c2; border-color:#c3cad6; }
  @keyframes tt-pop { from { transform:scale(1.6); background:var(--yel) } to { transform:none } }
  .tt .stackwrap { flex:1; border:3px solid var(--ink); border-top:none; border-radius:0 0 12px 12px; display:flex; flex-direction:column-reverse; gap:8px; padding:10px; background:#fff; position:relative; overflow:hidden; }
  .tt .cs-tag { font:600 14px var(--mono); color:var(--muted); text-align:center; margin-bottom:6px; }
  .tt .fr { border-radius:9px; padding:6px 12px; font:600 19px var(--mono); background:#e6eaf1; color:#5b667a; border:2px solid #c3cad6; display:flex; flex-direction:column; gap:1px; white-space:nowrap; }
  .tt .fr small { font:500 14px var(--mono); }
  .tt .fr.top { background:#fff3c4; color:#7a5600; border-color:#d9a400; }
  .tt .fr.none { background:#fde2e0; color:var(--red); border-color:var(--red); }
  .tt .fr.fin { opacity:.55; border-style:dashed; }
  .tt .fr.in { animation:tt-in .4s ease-out; }
  .tt .fr.out { animation:tt-out .4s ease-in forwards; }
  @keyframes tt-in { from { transform:translateY(-90px); opacity:0 } to { transform:none; opacity:1 } }
  @keyframes tt-out { to { transform:translateY(-110px); opacity:0 } }
  .tt .empty { position:absolute; inset:0; display:grid; place-items:center; color:var(--muted); font:18px var(--mono); }
  .tt .q { display:flex; align-items:center; gap:10px; min-height:74px; }
  .tt .q .end { font:700 18px var(--mono); color:var(--muted); white-space:nowrap; }
  .tt .qbox { display:flex; gap:10px; flex:1; border:3px solid var(--ink); border-left:none; border-right:none; padding:8px; min-height:74px; align-items:center; position:relative; background:#fff; }
  .tt .qi { font:700 26px var(--mono); width:64px; text-align:center; padding:10px 0; border:3px solid var(--blue); border-radius:10px; background:#e4ebfb; color:var(--ink); }
  .tt .qi.in { animation:tt-qin .45s ease-out; }
  .tt .qi.out { position:absolute; left:8px; animation:tt-qout .45s ease-in forwards; background:var(--yel); border-color:#b07d00; }
  @keyframes tt-qin { from { transform:translateX(160px); opacity:0 } to { transform:none; opacity:1 } }
  @keyframes tt-qout { to { transform:translateX(-140px); opacity:0 } }
  .tt .q .qempty { color:var(--muted); font:18px var(--mono); }
  .tt .tt-bar { display:flex; align-items:center; gap:10px; }
  .tt .cap { flex:1; font-size:25px; line-height:1.3; min-height:66px; }
  .tt .cap code { font-size:.9em; background:#e9edf5; padding:1px 6px; border-radius:5px; }
  .tt button { font:600 17px var(--mono); padding:9px 14px; border-radius:8px; border:2px solid var(--ink); background:#fff; color:var(--ink); cursor:pointer; white-space:nowrap; }
  .tt button.go { background:var(--blue); border-color:var(--blue); color:#fff; }
  .tt button.play { background:var(--green); border-color:var(--green); color:#fff; min-width:118px; }
  .tt .count { font:16px var(--mono); color:var(--muted); width:84px; white-space:nowrap; text-align:right; }
  .tt .seg-btns { display:inline-flex; }
  .tt .seg-btns button { border-radius:0; margin-left:-2px; padding:7px 12px; font-size:16px; }
  .tt .seg-btns button:first-child { border-radius:8px 0 0 8px; margin-left:0; }
  .tt .seg-btns button:last-child { border-radius:0 8px 8px 0; }
  .tt .seg-btns button.on { background:var(--ink); color:#fff; }
  .tt .tt-top { display:flex; align-items:center; gap:16px; flex-wrap:wrap; }
  .tt .tt-top .lbl { font:600 16px var(--mono); color:var(--muted); }
  .tt .race-head { display:flex; justify-content:space-between; align-items:baseline; margin-bottom:8px; }
  .tt .race-head h3 { font-size:30px; margin:0; }
  .tt .race-head .stat { font:600 19px var(--mono); color:var(--muted); }
  .tt .race-head .stat b { color:var(--ink); font-size:24px; }
  .tt .mem { font:600 18px var(--mono); color:var(--muted); margin-top:8px; }
  .tt .mem b { color:var(--blue); }
  .tt .legend { display:flex; gap:18px; font:15px var(--mono); color:var(--muted); align-items:center; flex-wrap:wrap; }
  .tt .legend span::before { content:''; display:inline-block; width:16px; height:16px; border-radius:50%; margin-right:6px; vertical-align:-3px; border:3px solid; }
  .tt .legend .l-cur::before { background:var(--yel); border-color:#b07d00; }
  .tt .legend .l-wait::before { background:#e4ebfb; border-color:var(--blue); }
  .tt .legend .l-done::before { background:#d7f0e4; border-color:var(--green); }
  .tt .legend .l-none::before { background:#fde2e0; border-color:var(--red); border-style:dashed; }
  .ttpv { margin-top:14px; border:2px solid #34405a; border-radius:10px; padding:12px; display:none; }
  .ttpv.on { display:block; }
  .ttpv .cap { font-size:17px; line-height:1.35; margin:6px 0 10px; color:#e9edf5; }
  .ttpv .row { display:flex; gap:8px; }
  .ttpv button { flex:1; font:600 15px system-ui; padding:8px; border-radius:7px; border:none; cursor:pointer; }`
  document.head.insertAdjacentHTML('beforeend', `<style>${css}</style>`)

  if (isPresenter) return presenterBox()

  // ---------- The tree (same rules as add_node: smaller goes left, equal or bigger goes right) ----------
  function buildTree(values) {
    let root = null
    const all = []
    const ins = (cur, n) => {
      if (n.v < cur.v) { if (!cur.l) { cur.l = n; n.parent = cur; n.side = 'left' } else ins(cur.l, n) }
      else { if (!cur.r) { cur.r = n; n.parent = cur; n.side = 'right' } else ins(cur.r, n) }
    }
    values.forEach((v, i) => {
      const n = { v, l: null, r: null, parent: null, id: i }
      all.push(n)
      if (!root) root = n; else ins(root, n)
    })
    let x = 0
    const lay = (n, d) => { if (!n) return; n.d = d; lay(n.l, d + 1); n.x = x++; lay(n.r, d + 1) }
    lay(root, 0)
    return { root, all, depth: Math.max(0, ...all.map((n) => n.d)) }
  }

  // ---------- Code listings (the real files, with their real line numbers) ----------
  const LIST = {
    in: { fn: 'dfs_in_order', file: 'dfs.py', lines: [[1, 'from my_tree import bst'], [2, ''], [3, 'def dfs_in_order(node):'], [4, '    if not node:'], [5, '        return'], [6, ''], [7, '    dfs_in_order(node.left)'], [8, '    print(node.value)'], [9, '    dfs_in_order(node.right)'], [10, ''], [11, 'dfs_in_order(bst.root)']],
      L: { call: 11, check: 4, ret: 5, left: 7, print: 8, right: 9, end: 9 } },
    pre: { fn: 'dfs_pre_order', file: 'orders.py', lines: [[1, 'from my_tree import bst'], [2, ''], [3, 'def dfs_pre_order(node):'], [4, '    if not node:'], [5, '        return'], [6, '    print(node.value, end=" ")'], [7, '    dfs_pre_order(node.left)'], [8, '    dfs_pre_order(node.right)'], [0, '⋮'], [17, 'dfs_pre_order(bst.root)']],
      L: { call: 17, check: 4, ret: 5, print: 6, left: 7, right: 8, end: 8 } },
    post: { fn: 'dfs_post_order', file: 'orders.py', lines: [[1, 'from my_tree import bst'], [0, '⋮'], [10, 'def dfs_post_order(node):'], [11, '    if not node:'], [12, '        return'], [13, '    dfs_post_order(node.left)'], [14, '    dfs_post_order(node.right)'], [15, '    print(node.value, end=" ")'], [0, '⋮'], [19, 'dfs_post_order(bst.root)']],
      L: { call: 19, check: 11, ret: 12, left: 13, right: 14, print: 15, end: 15 } },
    bfs: { fn: 'bfs', file: 'bfs.py', lines: [[1, 'from my_tree import bst'], [2, 'from queues import Queue'], [3, ''], [4, 'def bfs(root):'], [5, '    if not root:'], [6, '        return'], [7, ''], [8, '    queue = Queue([root])'], [9, ''], [10, '    while queue._items:'], [11, '        current = queue.popleft()'], [12, '        print(current.value)'], [13, ''], [14, '        if current.left:'], [15, '            queue.append(current.left)'], [16, '        if current.right:'], [17, '            queue.append(current.right)'], [18, ''], [19, 'bfs(bst.root)']] },
  }
  const ORDER_NAME = { pre: 'pre-order', in: 'in-order', post: 'post-order', none: 'just walk' }

  const hl = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;')
    .replace(/"[^"]*"/g, (m) => `<span class="s">${m}</span>`)
    .replace(/\b(def|if|not|return|while|from|import)\b/g, '<span class="k">$1</span>')
    .replace(/\b(dfs_in_order|dfs_pre_order|dfs_post_order|bfs|print|Queue|popleft|append)(?=\()/g, '<span class="f">$1</span>')

  // ---------- Step generators ----------
  function dfsSteps(T, order) {
    const { fn, L } = LIST[order], steps = [], out = [], frames = []
    const snap = (line, cap, extra = {}) => steps.push({ line, cap, out: [...out], frames: frames.map((f) => ({ ...f })), ...extra })
    const c = (s) => `<code>${s}</code>`
    snap(0, 'Press <b>N</b> (or Next) to step. Nothing has run yet.')
    frames.push({ label: '&lt;module&gt;', line: L.call })
    snap(L.call, `The file calls ${c(fn + '(bst.root)')}. We start at the <b>root</b>, ${T.root.v}.`)
    const visit = (n, parent, side) => {
      if (!n) {
        frames.push({ label: `${fn}(None)`, line: L.ret, none: true })
        snap(L.ret, `${c(fn + '(None)')}: ${parent.v} has no ${side} child. ${c('if not node')} is True, so ${c('return')}: <b>dead end</b>, back up to ${parent.v}.`, { stub: `${parent.id}${side[0]}` })
        frames.pop(); return
      }
      frames.push({ label: `${fn}(${n.v})`, line: L.check, node: n.id })
      snap(L.check, `${c(fn + '(' + n.v + ')')} goes on top of the stack. ${n.v} is a real node, not None, so we keep going.`)
      const top = frames[frames.length - 1]
      if (order === 'pre') { top.line = L.print; out.push(n.v); snap(L.print, `<b>Pre-order:</b> print ${n.v} <b>right away</b>, before its children.`, { printed: n.id }) }
      top.line = L.left
      snap(L.left, `Go <b>left</b> first: call ${c(fn + '(' + (n.l ? n.l.v : 'None') + ')')}. ${fn}(${n.v}) <b>waits</b> on line ${L.left}.`)
      visit(n.l, n, 'left')
      if (order === 'in') { top.line = L.print; out.push(n.v); snap(L.print, `Back in ${fn}(${n.v}): its whole left side is done. <b>In-order:</b> print ${n.v} <b>now</b>, between left and right.`, { printed: n.id }) }
      top.line = L.right
      snap(L.right, `${order === 'in' ? '' : `Back in ${fn}(${n.v}), left side done. `}Now go <b>right</b>: call ${c(fn + '(' + (n.r ? n.r.v : 'None') + ')')}.`)
      visit(n.r, n, 'right')
      if (order === 'post') { top.line = L.print; out.push(n.v); snap(L.print, `Back in ${fn}(${n.v}): <b>both</b> sides done. <b>Post-order:</b> print ${n.v} <b>last</b>.`, { printed: n.id }) }
      top.line = L.end; top.fin = true
      snap(L.end, `${fn}(${n.v}) has nothing left to run. It comes <b>off</b> the stack and ${parent ? `${fn}(${parent.v}) carries on where it waited` : 'we are back in the file'}.`)
      frames.pop()
    }
    visit(T.root, null, '')
    snap(L.call, `Back in the file: the stack is down to ${c('&lt;module&gt;')}. Printed: <b>${out.join(' ')}</b>${order === 'in' ? ' (sorted!)' : ''}.`)
    frames.pop()
    snap(0, `Done. ${ORDER_NAME[order]} printed <b>${out.join(' ')}</b>. The stack only ever held <b>one path</b> from the root.`)
    return steps
  }

  function bfsSteps(T, code) {
    const steps = [], out = [], queue = []
    const snap = (line, cap, extra = {}) => steps.push({ line, cap, out: [...out], queue: queue.map((n) => n.id), ...extra })
    const c = (s) => (code ? `<code>${s}</code>` : s)
    snap(0, code ? 'Press <b>N</b> (or Next) to step. Nothing has run yet.' : 'Press <b>N</b> to step. Everyone joins one line and is served in order.')
    if (code) {
      snap(19, `The file calls ${c('bfs(bst.root)')}: start at the root, ${T.root.v}.`)
      snap(5, `${c('if not root')}: ${T.root.v} is a real node, so we keep going.`)
    }
    queue.push(T.root)
    snap(8, code ? `${c('queue = Queue([root])')}: the line starts with just the root, <b>${T.root.v}</b>.` : `The root, <b>${T.root.v}</b>, is first in line.`, { level: 0 })
    while (queue.length) {
      const n = queue.shift()
      snap(11, code ? `${c('while queue._items')}: someone is in line. ${c('popleft()')} takes the <b>front</b>: ${c('current')} is ${n.v}.` : `Take the <b>front</b> of the line: <b>${n.v}</b> (level ${n.d}).`, { cur: n.id, popped: n.id, level: n.d })
      out.push(n.v)
      snap(12, code ? `${c('print(current.value)')}: print ${n.v}.` : `Visit ${n.v}: write it down.`, { cur: n.id, printed: n.id, level: n.d })
      if (!n.l && !n.r) { snap([14, 16], code ? `${n.v} has no left and no right child: nothing joins the line.` : `${n.v} has no children: nobody new joins the line.`, { cur: n.id, level: n.d }); continue }
      if (n.l) { queue.push(n.l); snap(15, code ? `${c('current.left')} is ${n.l.v}: ${c('append')} it to the <b>back</b> of the line.` : `${n.v}'s left child, <b>${n.l.v}</b>, joins the <b>back</b> of the line.`, { cur: n.id, added: n.l.id, level: n.d }) }
      else snap(14, code ? `${n.v} has no left child: skip line 15.` : `${n.v} has no left child.`, { cur: n.id, level: n.d })
      if (n.r) { queue.push(n.r); snap(17, code ? `${c('current.right')} is ${n.r.v}: ${c('append')} it to the <b>back</b> of the line.` : `${n.v}'s right child, <b>${n.r.v}</b>, joins the <b>back</b> of the line.`, { cur: n.id, added: n.r.id, level: n.d }) }
      else snap(16, code ? `${n.v} has no right child: skip line 17.` : `${n.v} has no right child.`, { cur: n.id, level: n.d })
    }
    snap(10, code ? `${c('while queue._items')}: the line is empty, so the loop stops. Printed: <b>${out.join(' ')}</b>.` : `The line is empty: done. Order: <b>${out.join(' ')}</b>, one level at a time.`)
    return steps
  }

  function walkSteps(T, pick) {
    const steps = [], out = []
    const snap = (n, at, cap, extra = {}) => steps.push({ node: n ? n.id : null, at, cap, out: [...out], ...extra })
    snap(null, null, 'Press <b>N</b> to step. Like a maze: always take the <b>left</b> path first, and back up only at a dead end.')
    const w = (n) => {
      const mark = (when) => { if (pick === when) { out.push(n.v); return { printed: n.id } } return {} }
      let ex = mark('pre')
      snap(n, 'pre', `Arrive at <b>${n.v}</b>${n.d === 0 ? ' (the root)' : ''}.${ex.printed !== undefined ? ` <b>Pre-order writes ${n.v} now.</b>` : ''} ${n.l ? `Take the <b>left</b> path, to ${n.l.v}.` : 'No left path: dead end.'}`, ex)
      if (n.l) w(n.l)
      ex = mark('in')
      snap(n, 'in', `${n.l ? `Back at <b>${n.v}</b>, left side done.` : `Still at <b>${n.v}</b>.`}${ex.printed !== undefined ? ` <b>In-order writes ${n.v} now.</b>` : ''} ${n.r ? `Take the <b>right</b> path, to ${n.r.v}.` : 'No right path either.'}`, ex)
      if (n.r) w(n.r)
      ex = mark('post')
      snap(n, 'post', `${n.v} is finished${n.l || n.r ? ': both sides explored' : ''}.${ex.printed !== undefined ? ` <b>Post-order writes ${n.v} now.</b>` : ''} ${n.parent ? `Back up to ${n.parent.v}.` : 'The whole tree is explored.'}`, ex)
    }
    w(T.root)
    snap(null, null, pick === 'none' ? 'Every node, every path. Now pick <b>when</b> to write a number down, and walk again.' : `Same walk, written down on the <b>${pick === 'pre' ? 'left side (arrive)' : pick === 'in' ? 'bottom (between)' : 'right side (leave)'}</b>: <b>${out.join(' ')}</b>.`)
    return steps
  }

  function raceSteps(T, target) {
    const pre = [], level = []
    const p = (n) => { if (!n) return; pre.push(n); p(n.l); p(n.r) }
    p(T.root)
    // stack size while visiting n = the path from the root to n; queue size = BFS line after n's children join
    const q = [T.root], qAfter = {}
    while (q.length) { const n = q.shift(); level.push(n); if (n.l) q.push(n.l); if (n.r) q.push(n.r); qAfter[n.id] = q.length }
    const steps = [{ i: -1, j: -1, cap: `Find <b>${target}</b>. Each press, both check one more node.` }]
    let i = -1, j = -1
    const fd = () => i >= 0 && pre[i].v === target, fb = () => j >= 0 && level[j].v === target
    while (!(fd() && fb())) {
      if (!fd()) i++
      if (!fb()) j++
      const prev = steps[steps.length - 1]
      const side = (name, k, list, newly, how) => {
        if (newly) return `<b>${name} found ${target}</b> after ${k + 1} checks`
        if (list[k].v === target) return `${name} is done (${k + 1} checks)`
        return `${name} checks <b>${list[k].v}</b> ${how(list[k])}`
      }
      steps.push({ i, j, cap: side('DFS', i, pre, fd() && prev.i !== i, () => '(going deep)') + '. ' + side('BFS', j, level, fb() && prev.j !== j, (n) => `(level ${n.d})`) + '.' })
    }
    const a = i + 1, b = j + 1
    steps.push({ i, j, cap: a === b ? `A tie: ${a} checks each.` : `<b>${a < b ? 'DFS' : 'BFS'} wins</b> this time: ${Math.min(a, b)} checks vs ${Math.max(a, b)}. ${a < b ? `${target} is down the left side, where DFS dives first.` : `${target} is close to the root, and BFS checks close nodes first.`}` })
    return { steps, pre, level, qAfter }
  }

  // ---------- Drawing the tree ----------
  const SLOT = 86, GAP = 118, R = 29
  function treeSvg(T, opts = {}) {
    const W = (T.all.length + 1) * SLOT, H = (T.depth + 1) * GAP + (opts.stubs ? 60 : 30)
    const X = (n) => (n.x + 1) * SLOT, Y = (n) => n.d * GAP + 58
    let s = `<svg viewBox="${opts.bands ? -70 : 0} 0 ${W + (opts.bands ? 70 : 0)} ${H}" preserveAspectRatio="xMidYMid meet">`
    if (opts.bands) for (let d = 0; d <= T.depth; d++) s += `<g class="band" data-d="${d}"><rect x="-70" y="${d * GAP + 58 - GAP / 2 + 6}" width="${W + 70}" height="${GAP - 12}" rx="10"/><text x="-58" y="${d * GAP + 64}">level ${d}</text></g>`
    T.all.forEach((n) => { if (n.parent) s += `<line class="edge" data-e="${n.id}" x1="${X(n.parent)}" y1="${Y(n.parent)}" x2="${X(n)}" y2="${Y(n)}"/>` })
    if (opts.stubs) T.all.forEach((n) => ['l', 'r'].forEach((k) => {
      if (n[k]) return
      const sx = X(n) + (k === 'l' ? -1 : 1) * SLOT * 0.36, sy = Y(n) + 62
      s += `<g class="stub" data-s="${n.id}${k}"><line x1="${X(n)}" y1="${Y(n)}" x2="${sx}" y2="${sy - 12}"/><circle cx="${sx}" cy="${sy}" r="12"/><text x="${sx}" y="${sy + 34}">None</text></g>`
    }))
    if (opts.trail) s += '<polyline class="trail" points=""/>'
    T.all.forEach((n) => {
      s += `<g class="node" data-n="${n.id}"><circle cx="${X(n)}" cy="${Y(n)}" r="${R}"/><text x="${X(n)}" y="${Y(n) + 1}">${n.v}</text>
        <g class="badge"><circle cx="${X(n) + 26}" cy="${Y(n) - 26}" r="15"/><text x="${X(n) + 26}" y="${Y(n) - 25}" text-anchor="middle" dominant-baseline="central"></text></g></g>`
    })
    if (opts.trail) s += '<circle class="ant" r="13" cx="0" cy="0" style="transform:translate(-100px,-100px)"/>'
    s += '</svg>'
    const pt = (n, at) => at === 'pre' ? [X(n) - R - 12, Y(n)] : at === 'in' ? [X(n), Y(n) + R + 12] : [X(n) + R + 12, Y(n)]
    return { html: s, pt }
  }

  // ---------- One widget ----------
  const widgets = []
  function mount(root, o = {}) {
    const d = root.dataset
    const values = (o.values || (d.values ? d.values.split(',').map(Number) : DEFAULT)).filter((v) => !Number.isNaN(v))
    const mode = o.mode || d.mode || 'dfs'
    const T = buildTree(values)
    const slide = root.closest('.slide')
    const w = { root, slide, timer: null, i: 0, speed: SPEEDS['1×'], alive: true }
    let order = o.order || d.order || 'in'
    const orders = (o.orders || d.orders || '').split(',').filter(Boolean)
    const picks = (o.pick || d.pick || 'none,pre,in,post').split(',')
    let pick = picks[0]
    const code = (o.code || d.code) !== 'no'
    const targets = (o.targets || d.targets || '10,7,13').split(',').map(Number)
    let target = targets[0]
    root.classList.add('tt')
    root.innerHTML = ''

    const top = document.createElement('div'); top.className = 'tt-top'
    const main = document.createElement('div'); main.className = 'tt-main'
    const bar = document.createElement('div'); bar.className = 'tt-bar'
    bar.innerHTML = `<div class="cap"></div><button data-a="back">◀ Back</button><button class="go" data-a="next">Next ▶</button><button class="play" data-a="play">▶ Play</button>
      <span class="seg-btns speed">${Object.keys(SPEEDS).map((k) => `<button data-sp="${k}" class="${k === '1×' ? 'on' : ''}">${k}</button>`).join('')}</span><button data-a="reset">Reset</button><div class="count"></div>`
    const segBtns = (cls, label, items, cur, names = {}) => `<span class="lbl">${label}</span><span class="seg-btns ${cls}">${items.map((k) => `<button data-${cls}="${k}" class="${k === cur ? 'on' : ''}">${names[k] || k}</button>`).join('')}</span>`

    let steps = [], draw = () => {}
    const legend = (items) => `<div class="legend">${items.map(([c, t]) => `<span class="${c}">${t}</span>`).join('')}</div>`

    if (mode === 'walk') {
      top.innerHTML = segBtns('pick', 'WRITE IT DOWN:', picks, pick, { none: 'just walk', pre: 'on the left (pre)', in: 'underneath (in)', post: 'on the right (post)' }) + legend([['l-cur', 'here now'], ['l-done', 'written down']])
      main.style.gridTemplateColumns = '1fr'
      const t = treeSvg(T, { trail: true })
      main.innerHTML = `<div class="tt-col"><div class="tt-treebox">${t.html}</div><div class="tt-out"></div></div>`
      w.pt = t.pt
      draw = (dir) => {
        const st = steps[w.i], svg = main.querySelector('svg')
        setNodes(svg, T, byOutput(T, st.out, (n) => (st.node === n.id ? 'cur' : '')))
        const pts = steps.slice(1, w.i + 1).filter((s) => s.node !== null).map((s) => w.pt(T.all[s.node], s.at))
        svg.querySelector('.trail').setAttribute('points', pts.map((p) => p.join(',')).join(' '))
        const ant = svg.querySelector('.ant')
        if (st.node !== null) { const [x, y] = w.pt(T.all[st.node], st.at); ant.style.transform = `translate(${x}px,${y}px)` }
        else ant.style.transform = 'translate(-100px,-100px)'
        drawOut(main.querySelector('.tt-out'), st.out, dir, pick === 'none' ? 'WRITTEN DOWN: (nothing, just walking)' : 'WRITTEN DOWN:')
      }
      w.build = () => { steps = walkSteps(T, pick) }
    } else if (mode === 'dfs') {
      if (orders.length > 1) top.innerHTML = segBtns('order', 'ORDER:', orders, order, ORDER_NAME) + legend([['l-cur', 'running now'], ['l-wait', 'waiting on the stack'], ['l-done', 'printed'], ['l-none', 'None (dead end)']])
      else top.innerHTML = legend([['l-cur', 'running now'], ['l-wait', 'waiting on the stack'], ['l-done', 'printed'], ['l-none', 'None (dead end)']])
      main.style.gridTemplateColumns = '430px 1fr 330px'
      const t = treeSvg(T, { stubs: true })
      main.innerHTML = `<div class="tt-col"><h4 class="fname"></h4><div class="tt-code"></div></div>
        <div class="tt-col"><h4>The tree</h4><div class="tt-treebox">${t.html}</div><div class="tt-out"></div></div>
        <div class="tt-col"><h4>The call stack</h4><div class="cs-tag">calls go on and come off the top</div><div class="stackwrap"></div></div>`
      draw = (dir) => {
        const st = steps[w.i], prev = steps[w.i - dir] || st, svg = main.querySelector('svg')
        drawCode(main, LIST[order], st.line)
        const onStack = st.frames.filter((f) => f.node !== undefined).map((f) => f.node)
        const topF = st.frames[st.frames.length - 1]
        setNodes(svg, T, byOutput(T, st.out, (n) => (topF && topF.node === n.id ? 'cur' : onStack.includes(n.id) ? 'wait' : '')))
        svg.querySelectorAll('.edge').forEach((e) => e.classList.toggle('path', onStack.includes(+e.dataset.e)))
        svg.querySelectorAll('.stub').forEach((s) => s.classList.toggle('on', s.dataset.s === st.stub))
        drawFrames(main.querySelector('.stackwrap'), st.frames, prev.frames, dir)
        drawOut(main.querySelector('.tt-out'), st.out, dir, 'PRINTED:')
      }
      w.build = () => { steps = dfsSteps(T, order) }
    } else if (mode === 'bfs') {
      top.innerHTML = legend([['l-cur', code ? 'current' : 'being visited'], ['l-wait', 'waiting in the queue'], ['l-done', code ? 'printed' : 'visited']])
      main.style.gridTemplateColumns = code ? '520px 1fr' : '1fr'
      const t = treeSvg(T, { bands: true })
      main.innerHTML = `${code ? '<div class="tt-col"><h4 class="fname"></h4><div class="tt-code" style="--codefont:18px"></div></div>' : ''}
        <div class="tt-col"><h4>The tree, level by level</h4><div class="tt-treebox">${t.html}</div>
        <div class="q"><span class="end">QUEUE<br>front →</span><div class="qbox"></div><span class="end">← back</span></div><div class="tt-out"></div></div>`
      draw = (dir) => {
        const st = steps[w.i], prev = steps[w.i - dir] || st, svg = main.querySelector('svg')
        if (code) drawCode(main, LIST.bfs, st.line)
        setNodes(svg, T, byOutput(T, st.out, (n) => (st.cur === n.id ? 'cur' : st.queue.includes(n.id) ? 'wait' : '')))
        svg.querySelectorAll('.band').forEach((b) => b.classList.toggle('on', +b.dataset.d === st.level))
        drawQueue(main.querySelector('.qbox'), st, prev, dir, T)
        drawOut(main.querySelector('.tt-out'), st.out, dir, code ? 'PRINTED:' : 'VISITED:')
      }
      w.build = () => { steps = bfsSteps(T, code) }
    } else if (mode === 'race') {
      top.innerHTML = segBtns('target', 'FIND:', targets.map(String), String(target)) + legend([['l-cur', 'checking now'], ['l-done', 'already checked']])
      main.style.gridTemplateColumns = '1fr 1fr'
      const a = treeSvg(T, {}), b = treeSvg(T, { bands: true })
      main.innerHTML = `<div class="tt-col"><div class="race-head"><h3>DFS <small style="font-size:18px;color:#5b6577">(deep first)</small></h3><span class="stat">checks: <b class="cd">0</b></span></div><div class="tt-treebox ta">${a.html}</div><div class="mem md"></div></div>
        <div class="tt-col"><div class="race-head"><h3>BFS <small style="font-size:18px;color:#5b6577">(level by level)</small></h3><span class="stat">checks: <b class="cb">0</b></span></div><div class="tt-treebox tb">${b.html}</div><div class="mem mb"></div></div>`
      let R0
      draw = () => {
        const st = steps[w.i]
        const paint = (svg, list, k) => setNodes(svg, T, (n) => {
          const at = list.indexOf(n)
          if (at === k) return [n.v === target ? 'found' : 'cur', k + 1]
          return at >= 0 && at < k ? ['done', at + 1] : ['', null]
        })
        paint(main.querySelector('.ta svg'), R0.pre, st.i)
        paint(main.querySelector('.tb svg'), R0.level, st.j)
        main.querySelector('.cd').textContent = st.i + 1
        main.querySelector('.cb').textContent = st.j + 1
        const dn = st.i >= 0 ? R0.pre[st.i] : null, bn = st.j >= 0 ? R0.level[st.j] : null
        main.querySelector('.md').innerHTML = dn ? `remembering (stack): <b>${dn.d + 1}</b> node${dn.d ? 's' : ''}, the path down to ${dn.v}` : 'remembering (stack): 0'
        main.querySelector('.mb').innerHTML = bn ? `remembering (queue): <b>${R0.qAfter[bn.id]}</b> waiting in line` : 'remembering (queue): 0'
      }
      w.build = () => { R0 = raceSteps(T, target); steps = R0.steps }
    }
    root.append(top, main, bar)
    if (!top.innerHTML) top.remove()

    const render = (dir) => {
      draw(dir)
      bar.querySelector('.cap').innerHTML = steps[w.i].cap
      bar.querySelector('.count').textContent = `${w.i} / ${steps.length - 1}`
      w.broadcast()
    }
    const stop = () => { clearInterval(w.timer); w.timer = null; bar.querySelector('[data-a=play]').textContent = '▶ Play' }
    const next = () => { if (w.i < steps.length - 1) { w.i++; render(1) } else stop() }
    const back = () => { stop(); if (w.i > 0) { w.i--; render(-1) } }
    const reset = () => { stop(); w.i = 0; render(0) }
    const play = () => {
      if (w.timer) return stop()
      if (w.i >= steps.length - 1) reset()
      bar.querySelector('[data-a=play]').textContent = '❚❚ Pause'
      next(); w.timer = setInterval(next, w.speed)
    }
    w.act = { next: () => { stop(); next() }, back, reset, play }
    w.broadcast = () => { if (w.active()) CH.postMessage({ t: 'state', has: true, i: w.i, total: steps.length - 1, cap: steps[w.i] ? steps[w.i].cap : '', playing: !!w.timer }) }
    w.active = () => w.alive && (!slide || slide.classList.contains('active'))
    w.stop = stop
    bar.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return
      b.blur()
      if (b.dataset.a) w.act[b.dataset.a]()
      if (b.dataset.sp) {
        w.speed = SPEEDS[b.dataset.sp]
        bar.querySelectorAll('[data-sp]').forEach((x) => x.classList.toggle('on', x === b))
        if (w.timer) { clearInterval(w.timer); w.timer = setInterval(next, w.speed) }
      }
    })
    top.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return
      b.blur()
      if (b.dataset.order) order = b.dataset.order
      if (b.dataset.pick) pick = b.dataset.pick
      if (b.dataset.target) target = Number(b.dataset.target)
      b.parentElement.querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b))
      w.build(); reset()
    })
    w.destroy = () => { stop(); w.alive = false; root.innerHTML = ''; widgets.splice(widgets.indexOf(w), 1) }
    w.build(); reset()
    widgets.push(w)
    return w
  }

  // look(n) → [class, badge number or null]
  function setNodes(svg, T, look) {
    svg.querySelectorAll('.node').forEach((g) => {
      const [cls, badge] = look(T.all[+g.dataset.n])
      g.setAttribute('class', 'node ' + cls)
      g.querySelector('.badge text').textContent = badge ?? ''
    })
  }
  // Which node printed each value: the k-th time a value is printed it is the k-th node with that value.
  function printedOrder(T, vals) {
    const used = new Set()
    return vals.map((v) => { const n = T.all.find((x) => x.v === v && !used.has(x)); if (n) used.add(n); return n })
  }
  const byOutput = (T, out, stateOf) => {
    const order = printedOrder(T, out)
    return (n) => { const st = stateOf(n), r = order.indexOf(n); return [st || (r >= 0 ? 'done' : ''), r >= 0 ? r + 1 : null] }
  }

  function drawCode(main, listing, line) {
    const lines = Array.isArray(line) ? line : [line]
    main.querySelector('.fname').textContent = listing.file
    main.querySelector('.tt-code').innerHTML = listing.lines.map(([no, t]) => no === 0
      ? `<div class="ln gap"><i></i><span>${t}</span></div>`
      : `<div class="ln${lines.includes(no) ? ' on' : ''}"><i>${no}</i><span>${hl(t) || ' '}</span></div>`).join('')
  }

  function drawFrames(wrap, frames, prevFrames, dir) {
    // a tall stack (a deep Playground tree): keep the bottom 2 and the top 4, fold the middle
    const fold = frames.length > 7 ? frames.length - 6 : 0
    const shown = fold ? [...frames.slice(0, 2), { gap: true }, ...frames.slice(-4)] : frames
    const grew = dir === 1 && frames.length > prevFrames.length
    wrap.innerHTML = shown.map((f, k) => {
      if (f.gap) return `<div class="fr fin"><span>⋮ ${fold} more waiting</span></div>`
      const top = k === shown.length - 1
      return `<div class="fr${top ? (f.none ? ' none' : ' top') : ''}${f.fin ? ' fin' : ''}${top && grew ? ' in' : ''}"><span>${f.label}</span><small>${top ? (f.fin ? 'finished' : 'running') : 'waiting'} · line ${f.line}</small></div>`
    }).join('') + (frames.length ? '' : '<div class="empty">(empty)</div>')
    if (dir === 1 && prevFrames.length > frames.length) {
      const gone = prevFrames[prevFrames.length - 1], el = document.createElement('div')
      el.className = 'fr out' + (gone.none ? ' none' : ' top')
      el.innerHTML = `<span>${gone.label}</span><small>returns</small>`
      wrap.append(el); setTimeout(() => el.remove(), 420)
    }
  }

  function drawQueue(box, st, prev, dir, T) {
    box.innerHTML = st.queue.map((id, k) => `<div class="qi${dir === 1 && id === st.added && k === st.queue.length - 1 ? ' in' : ''}">${T.all[id].v}</div>`).join('') || '<span class="qempty">(empty)</span>'
    if (dir === 1 && st.popped !== undefined) {
      const el = document.createElement('div'); el.className = 'qi out'; el.textContent = T.all[st.popped].v
      box.append(el); setTimeout(() => el.remove(), 460)
    }
  }

  function drawOut(el, out, dir, label) {
    el.innerHTML = `<b>${label}</b>` + out.map((v, k) => `<span class="chip${dir === 1 && k === out.length - 1 ? ' new' : ''}">${v}</span>`).join('')
  }

  // ---------- Keys + presenter link ----------
  addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (e.target.closest && e.target.closest('input, textarea, select, .vscode')) return
    const w = widgets.find((x) => x.active()); if (!w) return
    const k = e.key.toLowerCase()
    if (k === 'n') { e.preventDefault(); w.act.next() }
    else if (k === 'b') { e.preventDefault(); w.act.back() }
    else if (k === 'k') { e.preventDefault(); w.act.play() }
  })
  CH.onmessage = ({ data: d }) => {
    const w = widgets.find((x) => x.active())
    if (d.t === 'hello') { if (w) w.broadcast(); else CH.postMessage({ t: 'state', has: false }) }
    if (d.t === 'cmd' && w) w.act[d.c]?.()
  }
  // N pressed in the presenter window arrives on the codepad channel
  PAD.addEventListener('message', ({ data: d }) => { if (d.t === 'cmd' && d.c === 'next') { const w = widgets.find((x) => x.active()); if (w) w.act.next() } })
  // Leaving a slide stops its animation; arriving tells the presenter window
  const stage = document.querySelector('.stage')
  if (stage) new MutationObserver(() => {
    widgets.forEach((w) => { if (!w.active()) w.stop() })
    const w = widgets.find((x) => x.active())
    if (w) w.broadcast(); else CH.postMessage({ t: 'state', has: false })
  }).observe(stage, { attributes: true, subtree: true, attributeFilter: ['class'] })

  document.querySelectorAll('.tt[data-mode]').forEach((el) => mount(el))
  window.TreeTrace = { mount, buildTree, dfsSteps, bfsSteps, walkSteps, raceSteps }

  // ---------- Presenter window ----------
  function presenterBox() {
    const add = () => {
      const side = document.querySelector('.pv .side')
      if (!side) return setTimeout(add, 200)
      const box = document.createElement('div'); box.className = 'ttpv'
      box.innerHTML = `<div class="meta">ANIMATION (N next · B back · K play)</div><div class="info meta"></div><div class="cap"></div>
        <div class="row"><button data-c="back">◀ Back</button><button data-c="next" style="background:#2552c9;color:#fff">Next ▶</button></div>
        <div class="row" style="margin-top:8px"><button data-c="play" style="background:#13795b;color:#fff">▶ Play / Pause</button><button data-c="reset">Reset</button></div>`
      side.insertBefore(box, side.querySelector('.next'))
      box.querySelectorAll('button').forEach((b) => (b.onclick = () => CH.postMessage({ t: 'cmd', c: b.dataset.c })))
      CH.onmessage = ({ data: d }) => {
        if (d.t !== 'state') return
        box.classList.toggle('on', d.has)
        if (!d.has) return
        box.querySelector('.info').textContent = `Step ${d.i} of ${d.total}${d.playing ? ' · playing' : ''}`
        box.querySelector('.cap').innerHTML = d.cap
      }
      // N already goes over the codepad channel (codepad.js); B and K come from here
      addEventListener('keydown', (k) => {
        if (k.key === 'b' || k.key === 'B') CH.postMessage({ t: 'cmd', c: 'back' })
        if (k.key === 'k' || k.key === 'K') CH.postMessage({ t: 'cmd', c: 'play' })
      })
      CH.postMessage({ t: 'hello' })
    }
    add()
  }
})()
