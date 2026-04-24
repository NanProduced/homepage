import { createContext, useCallback, useContext, useState } from "react";

export const DragDropContext = createContext();

export function DragDropProvider({ children }) {
  const [draggedItem, setDraggedItem] = useState(null);
  const [dragOverIndex, setDragOverIndex] = useState(null);
  const [dragOverListId, setDragOverListId] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleDragStart = useCallback((item, index, listId) => {
    setDraggedItem({ ...item, index, listId });
    setDragOverIndex(index);
    setDragOverListId(listId);
    setIsDragging(true);
  }, []);

  const handleDragOver = useCallback((e, index, listId) => {
    e.preventDefault();
    setDragOverIndex(index);
    setDragOverListId(listId);
  }, []);

  const handleDragEnd = useCallback(() => {
    setIsDragging(false);
  }, []);

  const clearDragState = useCallback(() => {
    setDraggedItem(null);
    setDragOverIndex(null);
    setDragOverListId(null);
    setIsDragging(false);
  }, []);

  const value = {
    draggedItem,
    dragOverIndex,
    dragOverListId,
    isDragging,
    handleDragStart,
    handleDragOver,
    handleDragEnd,
    clearDragState,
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
