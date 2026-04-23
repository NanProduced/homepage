import { createContext, useCallback, useContext, useState } from "react";

export const DragDropContext = createContext();

export function DragDropProvider({ children, onDrop }) {
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [dragOverListId, setDragOverListId] = useState(null);

  const handleDragStart = useCallback((item, index, listId) => {
    setDraggedItem({ ...item, index, listId });
  }, []);

  const handleDragOver = useCallback((e, index, listId) => {
    e.preventDefault();
    setDragOverIndex(index);
    setDragOverListId(listId);
  }, []);

  const handleDragEnd = useCallback((e) => {
    e.preventDefault();
    if (draggedItem && dragOverIndex !== null && dragOverListId) {
      if (draggedItem.listId === dragOverListId) {
        if (draggedItem.index !== dragOverIndex) {
          onDrop?.(draggedItem, dragOverIndex, dragOverListId);
        }
      } else {
        onDrop?.(draggedItem, dragOverIndex, dragOverListId);
      }
    }
    setDraggedItem(null);
    setDragOverIndex(null);
    setDragOverListId(null);
  }, [draggedItem, dragOverIndex, dragOverListId, onDrop]);

  const value = {
    draggedItem,
    dragOverIndex,
    dragOverListId,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
  };

  return <DragDropContext.Provider value={value}>{children}</DragDropContext.Provider>;
}

export function useDragDrop() {
  const context = useContext(DragDropContext);
  if (!context) {
    throw new Error("useDragDrop must be used within a DragDropProvider");
  }
  return context;
}
