class Queue:
    def __init__(self, items=None):
        self._items = items if items else []

    def append(self, item):
        self._items.append(item)

    def popleft(self):
        return self._items.pop(0)
