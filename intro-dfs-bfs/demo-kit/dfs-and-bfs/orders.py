from my_tree import bst

def dfs_pre_order(node):
    if not node:
        return
    print(node.value, end=" ")
    dfs_pre_order(node.left)
    dfs_pre_order(node.right)

def dfs_post_order(node):
    if not node:
        return
    dfs_post_order(node.left)
    dfs_post_order(node.right)
    print(node.value, end=" ")

dfs_pre_order(bst.root)
print()
dfs_post_order(bst.root)
print()
