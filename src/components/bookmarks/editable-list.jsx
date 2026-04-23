import classNames from "classnames";
import EditableBookmarkItem from "./editable-item";

export default function EditableBookmarksList({ bookmarks, layout, bookmarksStyle, onEdit, onDelete, onAdd }) {
  const iconOnly = bookmarksStyle === "row" || layout?.style === "row";

  return (
    <ul
      className={classNames(
        iconOnly ? "flex flex-wrap gap-3" : "grid gap-2",
        iconOnly ? "sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6" : "grid-cols-1"
      )}
    >
      {bookmarks?.map((bookmark, index) => (
        <EditableBookmarkItem
          key={bookmark.name || index}
          bookmark={bookmark}
          iconOnly={iconOnly}
          onEdit={onEdit}
          onDelete={onDelete}
          listId="bookmarks"
          index={index}
        />
      ))}
      <li className="flex items-center justify-center">
        <button
          type="button"
          onClick={onAdd}
          className={classNames(
            "flex items-center gap-2 px-4 py-3 rounded-md font-medium transition-all border-2 border-dashed",
            "border-theme-300 dark:border-theme-600",
            "text-theme-500 dark:text-theme-400",
            "hover:bg-theme-200/30 dark:hover:bg-white/5",
            "hover:border-theme-400 dark:hover:border-theme-500",
            "hover:text-theme-700 dark:hover:text-theme-200",
            iconOnly ? "h-[60px] w-[60px] grid" : "w-full mb-3"
          )}
        >
          <span className="text-2xl">+</span>
          <span className={iconOnly ? "hidden" : "block"}>Add Bookmark</span>
        </button>
      </li>
    </ul>
  );
}
