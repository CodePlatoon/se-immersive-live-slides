# Runbook · DFS vs BFS (DS 10, Fri Jan 8, 2027)

One lecture, **about an hour**, 27 slides. Python code-along in the slide VS Code (real Python 3 in the browser), plus step-through animations.

## Before class
- Open `lecture-1-dfs-vs-bfs/slides.html` in **Chrome**, with internet (the editor and Python load once; "Python loading…" for a few seconds is normal).
- Your own terminal: `python3 --version` (3.10 or newer: the curriculum's `TreeNode | None` needs it).
- Press **P** for the presenter window, **T** to start the clock. The presenter window shows an **ANIMATION** box (Back / Next / Play / Reset + the caption) on animation slides.
- Rehearse once: each code slide from the notes' **TYPE THIS** block, and each animation slide with **N** and **Play**.

## Keys
| Where | Key | Does |
|---|---|---|
| Code slide | **N** | types the next step (backup) |
| Code slide | **R** | types and runs the command |
| Editor | **Ctrl+S** / **Esc** | save / give the keys back to the deck |
| Animation slide | **N** / **B** | next step / back a step |
| Animation slide | **K** | play / pause (speed buttons: ½× 1× 2×) |

While the cursor is in the editor, the terminal or the embedded docs, the arrow keys go **there**. Click the slide outside them, or use the presenter's **Next**.

## Per slide
| # | Min | Do | Say |
|---|---|---|---|
| 1 | 0 | T; students `mkdir dfs-and-bfs`, `cd dfs-and-bfs`, `code .` | baby steps: pictures first, code last |
| 2 | 1 | ask: lost keys, one hallway or every room nearby? | maze = DFS · ripple = BFS |
| 3 | 3 | point at root, child, leaf, level, subtree | same tree as the BST lecture |
| 4 | 5 | click **tree.py** in the Explorer (copied from the curriculum); type **my_tree.py**, add `print(bst)`, `python3 my_tree.py`, then delete the print | "can anyone read that?" → we need a way to walk it |
| 5 | 9 | read the four questions | stack for DFS, queue for BFS |
| 6 | 11 | read the four maze rules | the last fork = the first one you go back to: a stack |
| 7 | 13 | **N** through the walk; stop at 1 and ask "where next?"; then Play at 2× | every node passed 3 times: left side, underneath, right side |
| 8 | 16 | pick **pre**, then **in** (ask "notice anything?"), then **post** | before, between, after. In-order reads a BST smallest to largest (it sorts nothing) |
| 9 | 19 | point at each column: Order, Steps, Our tree, Use it when | the name says where the node goes; pre = rebuild a tree, in = values in order (tree unchanged), post = delete / folder sizes |
| 10 | 21 | point at the blue and green boxes, then red | every child is the root of a smaller tree; None = the base case |
| 11 | 23 | **dfs.py** (4 parts), `python3 dfs.py`; ask for the output first | 1 3 4 6 7 8 10 13 14: in order; add_node did that, in-order just reads it |
| 12 | 27 | first say "no stack in dfs.py? Recursion gives us one: the call stack", then **N** ~12 steps, Play 2× | yellow = running, blue = waiting, red = None returns; the stack = one path |
| 13 | 30 | **orders.py** (4 parts), `python3 orders.py` | move one line |
| 14 | 33 | pick pre, then post | the stack moves the same; only the print moved. Skip if late |
| 15 | 35 | point at LinkedIn and the coffee line; read the 4 rules | children join the back |
| 16 | 37 | **N**; after 3 is visited ask "line is 10, 1, 6: who's next?" | 10: it waited longest |
| 17 | 40 | **queues.py** (3 parts) + **bfs.py** (6 parts), `python3 bfs.py` | Queue = the Stacks lecture's Queue, deque's names; no recursion |
| 18 | 45 | **N** through 8's loop, then Play | popleft takes the front, append adds to the back |
| 19 | 48 | point at 10 on both trees | 7th for DFS, 3rd for BFS |
| 20 | 49 | predict, then race **10**, **7**, **13** | 10 → BFS (3 vs 7) · 7 → DFS (6 vs 8) · 13 → tie (9). Ask "which is faster?": neither; BFS finds close first, DFS finds deep first, BFS's first find is always the closest |
| 21 | 51 | the curriculum's table, row by row | a million-node tree: ~20 calls vs ~500,000 in the queue |
| 22 | 53 | ask "which of these did you use today?" | a BST search needs neither |
| 23 | 55 | two bullets per side | "what's down this path?" vs "what's nearest?" |
| 24 | 57 | walk the flowchart once with "print a BST sorted" | keep it open for the activity |
| 25 | 58 | timer 6 min; open activity-dfs-or-bfs/ | first 6 cards are core |
| 26 | 64 | click both docs tabs | deque has append and popleft, the same names |
| 27 | 65 | point at the name table | val, return, deque |

## Time checks
- Slide 11 (dfs.py) by **minute 23**. Late? Play slides 7 and 8 at 2× without stopping.
- Slide 15 (BFS) by **minute 35**. Late? Skip slide 14, and **N N N N R** on slide 13.
- Slide 20 (race) by **minute 49**. Late? **R** on slide 17 (N types every part first), and only race **10**.
- Activity by **minute 58**. Stop at card 6 if it's past minute 64.

## What the code prints
| File | Output |
|---|---|
| `python3 my_tree.py` (with `print(bst)`) | one long line: `VAL: 8 \| LEFT: VAL: 3 \| LEFT: VAL: 1 \| LEFT: None \| Right: None \| Right: VAL: 6 …` |
| `python3 dfs.py` | `1 3 4 6 7 8 10 13 14`, one per line |
| `python3 orders.py` | `8 3 1 6 4 7 10 14 13` then `1 4 7 6 3 13 14 10 8` |
| `python3 bfs.py` | `8 3 10 1 6 14 4 7 13`, one per line |

Checked with python3 3.14 on a laptop and with the slide's Python: the same output.

## The animations
| Slide | What it shows | Steps |
|---|---|---|
| 7 | the walk, nothing written down | 28 |
| 8 | the walk, writing down pre / in / post | 28 |
| 12 | dfs.py: code line, tree, call stack, output | 58 |
| 14 | the same, with a pre / in / post picker | 58 |
| 16 | BFS with no code: the queue and the levels | 34 |
| 18 | bfs.py: code line, tree, queue, output | 36 |
| 20 | race: DFS (pre-order) vs BFS, find 10 / 7 / 13 | 8 / 9 / 10 |

Every order in the animations comes from running the traversal on the tree, and matches the real python3 output above.

## Things to expect
- `python3: command not found` on Windows → `python dfs.py`.
- `ModuleNotFoundError: No module named 'tree'` → the files aren't in one folder, or they ran it from another folder.
- The whole tree prints before the output → `print(bst)` is still in `my_tree.py`.
- `AttributeError: 'NoneType' object has no attribute 'left'` → the base case (`if not node: return`) is missing.
- A student names the file `queue.py` → it hides Python's own `queue` module. Name it `queues.py`.
- "Why `my_tree.py`?" → so `tree.py` stays exactly the curriculum's code, and every file builds the same tree.
- "Why not `deque`?" → they may: slide 26. The curriculum's code uses `Queue(...)` with `_items`, so we wrote that small class.
- "Is a BST search DFS?" → no: it follows the BST rule down one path. DFS and BFS are for when there's no rule or you need everything.
