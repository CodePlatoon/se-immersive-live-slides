from my_tree import bst

def dfs_in_order(node):
    if not node:
        return

    dfs_in_order(node.left)
    print(node.value)
    dfs_in_order(node.right)

dfs_in_order(bst.root)
