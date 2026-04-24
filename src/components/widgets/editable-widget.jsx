import classNames from "classnames";
import Widget from "components/widgets/widget";
import { BiEdit, BiTrash, BiGrab } from "react-icons/bi";
import { useDragDrop } from "utils/contexts/drag-drop";

export default function EditableWidget({ widget, style, onEdit, onDelete, index }) {
  const { handleDragStart, handleDragOver, dragOverIndex, dragOverListId, isDragging } = useDragDrop();
  
  const listId = "widgets";
  const isDragOver = dragOverListId === listId && dragOverIndex === index;
  const isBeingDragged = isDragging;

  const handleDragStartEvent = (e) => {
    handleDragStart(widget, index, listId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOverEvent = (e) => {
    e.preventDefault();
    handleDragOver(e, index, listId);
  };

  return (
    <div
      className={classNames(
        "relative group transition-all duration-200",
        isDragOver && "ring-2 ring-theme-500 rounded-lg",
        isBeingDragged && "opacity-50"
      )}
      draggable
      onDragStart={handleDragStartEvent}
      onDragOver={handleDragOverEvent}
    >
      <Widget widget={widget} style={style} />
      
      <div className="absolute -top-2 -right-2 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity z-30">
        <div
          className="p-1 bg-theme-100 dark:bg-theme-800 rounded-md shadow-md cursor-grab active:cursor-grabbing hover:bg-theme-200 dark:hover:bg-theme-700"
          title="Drag to reorder"
        >
          <BiGrab className="w-4 h-4 text-theme-600 dark:text-theme-400" />
        </div>
        <button
          type="button"
          onClick={() => onEdit?.(widget, index)}
          className="p-1 bg-theme-100 dark:bg-theme-800 rounded-md shadow-md hover:bg-theme-200 dark:hover:bg-theme-700"
          title="Edit widget"
        >
          <BiEdit className="w-4 h-4 text-theme-600 dark:text-theme-400" />
        </button>
        <button
          type="button"
          onClick={() => onDelete?.(widget, index)}
          className="p-1 bg-red-100 dark:bg-red-900/30 rounded-md shadow-md hover:bg-red-200 dark:hover:bg-red-800/40"
          title="Delete widget"
        >
          <BiTrash className="w-4 h-4 text-red-600 dark:text-red-400" />
        </button>
      </div>
    </div>
  );
}
