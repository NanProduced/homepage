import { Disclosure, Transition } from "@headlessui/react";
import classNames from "classnames";
import EditableBookmarksList from "components/bookmarks/editable-list";
import ErrorBoundary from "components/errorboundry";
import ResolvedIcon from "components/resolvedicon";
import { useEffect, useRef } from "react";
import { BiEdit, BiTrash } from "react-icons/bi";
import { useEditManager } from "utils/contexts/edit-manager";

export default function EditableBookmarksGroup({
  bookmarks,
  layout,
  disableCollapse,
  groupsInitiallyCollapsed,
  bookmarksStyle,
  maxGroupColumns,
}) {
  const panel = useRef();
  const {
    handleEditBookmarkGroup,
    handleDeleteBookmarkGroup,
    handleEditBookmark,
    handleDeleteBookmark,
    handleAddBookmark,
  } = useEditManager();

  useEffect(() => {
    if (layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) panel.current.style.height = `0`;
  }, [layout, groupsInitiallyCollapsed]);

  return (
    <div
      key={bookmarks.name}
      className={classNames(
        "bookmark-group flex-1 overflow-hidden",
        layout?.style === "row" ? "basis-full" : "basis-full md:basis-1/4 lg:basis-1/5 xl:basis-1/6",
        layout?.style !== "row" && maxGroupColumns && parseInt(maxGroupColumns, 10) > 6
          ? `3xl:basis-1/${maxGroupColumns}`
          : "",
        layout?.header === false ? "px-1" : "p-1 pb-0"
      )}
    >
      <Disclosure defaultOpen={!(layout?.initiallyCollapsed ?? groupsInitiallyCollapsed)}>
        {({ open }) => (
          <>
            {layout?.header !== false && (
              <div className="flex items-center gap-2">
                <Disclosure.Button
                  disabled={disableCollapse}
                  className="flex-1 flex w-full select-none items-center group"
                >
                  {layout?.icon && (
                    <div className="shrink-0 mr-2 w-7 h-7 bookmark-group-icon">
                      <ResolvedIcon icon={layout.icon} />
                    </div>
                  )}
                  <h2 className="text-theme-800 dark:text-theme-300 text-xl font-medium bookmark-group-name">
                    {bookmarks.name}
                  </h2>
                  <div className="flex items-center gap-1 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEditBookmarkGroup(bookmarks);
                      }}
                      className="p-1 text-theme-500 dark:text-theme-400 hover:text-theme-700 dark:hover:text-theme-200 rounded hover:bg-theme-200/50 dark:hover:bg-white/10"
                      title="Edit Group"
                    >
                      <BiEdit className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleDeleteBookmarkGroup(bookmarks);
                      }}
                      className="p-1 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 rounded hover:bg-red-200/50 dark:hover:bg-red-900/20"
                      title="Delete Group"
                    >
                      <BiTrash className="w-4 h-4" />
                    </button>
                  </div>
                </Disclosure.Button>
              </div>
            )}
            <Transition
              className="block!"
              unmount={false}
              beforeLeave={() => {
                panel.current.style.height = `${panel.current.scrollHeight}px`;
                setTimeout(() => {
                  panel.current.style.height = `0`;
                }, 1);
              }}
              beforeEnter={() => {
                panel.current.style.height = `0px`;
                setTimeout(() => {
                  panel.current.style.height = `${panel.current.scrollHeight}px`;
                }, 1);
              }}
            >
              <Disclosure.Panel className="transition-all overflow-hidden duration-300 ease-out" ref={panel} static>
                <ErrorBoundary>
                  <EditableBookmarksList
                    bookmarks={bookmarks.bookmarks}
                    layout={layout}
                    bookmarksStyle={bookmarksStyle}
                    onEdit={handleEditBookmark}
                    onDelete={handleDeleteBookmark}
                    onAdd={() => handleAddBookmark(bookmarks.name)}
                  />
                </ErrorBoundary>
              </Disclosure.Panel>
            </Transition>
          </>
        )}
      </Disclosure>
    </div>
  );
}
