from my_tree import bst
from queues import Queue

def bfs(root):
    if not root:
        return

    queue = Queue([root])

    while queue._items:
        current = queue.popleft()
        print(current.value)

        if current.left:
            queue.append(current.left)
        if current.right:
            queue.append(current.right)

bfs(bst.root)
