import { Disclosure, Transition } from "@headlessui/react";
import classNames from "classnames";
import EditableServicesList from "components/services/editable-list";
import ErrorBoundary from "components/errorboundry";
import ResolvedIcon from "components/resolvedicon";
import { useEffect, useRef } from "react";
import { BiEdit, BiTrash, BiPlus } from "react-icons/bi";
import { columnMap } from "utils/layout/columns";
import { useEditManager } from "utils/contexts/edit-manager";

export default function EditableServicesGroup({
  group,
  layout,
  maxGroupColumns,
  disableCollapse,
  useEqualHeights,
  groupsInitiallyCollapsed,
  isSubgroup,
}) {
  const panel = useRef();
  const {
    handleEditServiceGroup,
    handleDeleteServiceGroup,
    handleEditService,
    handleDeleteService,
    handleAddService,
    handleReorderService,
  } = useEditManager();

  useEffect(() => {
    if (layout?.initiallyCollapsed ?? groupsInitiallyCollapsed) panel.current.style.height = `0`;
  }, [layout, groupsInitiallyCollapsed]);

  let groupPadding = layout?.header === false ? "px-1" : "p-1 pb-0";
  if (isSubgroup) groupPadding = "";

  return (
    <div
      key={group.name}
      className={classNames(
        "services-group flex-1",
        layout?.style === "row" ? "basis-full" : "basis-full md:basis-1/2 lg:basis-1/3 xl:basis-1/4",
        layout?.style !== "row" && maxGroupColumns ? `3xl:basis-1/${maxGroupColumns}` : "",
        groupPadding,
        isSubgroup ? "subgroup" : ""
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
                    <div className="shrink-0 mr-2 w-7 h-7 service-group-icon">
                      <ResolvedIcon icon={layout.icon} />
                    </div>
                  )}
                  <h2 className="flex text-theme-800 dark:text-theme-300 text-xl font-medium service-group-name">
                    {group.name}
                  </h2>
                  <div className="flex items-center gap-1 ml-2">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleEditServiceGroup(group);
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
                        handleDeleteServiceGroup(group);
                      }}
                      className="p-1 text-red-500 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 rounded hover:bg-red-200/50 dark:hover:bg-red-900/20"
                      title="Delete Group"
                    >
                      <BiTrash className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                      }}
                      className="p-1 text-green-500 dark:text-green-400 hover:text-green-700 dark:hover:text-green-300 rounded hover:bg-green-200/50 dark:hover:bg-green-900/20"
                      title="Add Subgroup"
                      disabled
                    >
                      <BiPlus className="w-4 h-4" />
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
                setTimeout(() => {
                  panel.current.style.height = "auto";
                }, 150);
              }}
            >
              <Disclosure.Panel className="transition-all overflow-hidden duration-300 ease-out" ref={panel} static>
                <ErrorBoundary>
                  <EditableServicesList
                    groupName={group.name}
                    services={group.services}
                    layout={layout}
                    useEqualHeights={useEqualHeights}
                    onEdit={handleEditService}
                    onDelete={handleDeleteService}
                    onAdd={handleAddService}
                    onReorder={handleReorderService}
                  />
                </ErrorBoundary>
                {group.groups?.length > 0 && (
                  <div
                    className={`grid ${
                      layout?.style === "row" ? `grid ${columnMap[layout?.columns]} gap-x-2` : "flex flex-col"
                    } gap-2`}
                  >
                    {group.groups.map((subgroup) => (
                      <EditableServicesGroup
                        key={subgroup.name}
                        group={subgroup}
                        layout={layout?.[subgroup.name]}
                        maxGroupColumns={maxGroupColumns}
                        disableCollapse={disableCollapse}
                        useEqualHeights={useEqualHeights}
                        groupsInitiallyCollapsed={groupsInitiallyCollapsed}
                        isSubgroup
                      />
                    ))}
                  </div>
                )}
              </Disclosure.Panel>
            </Transition>
          </>
        )}
      </Disclosure>
    </div>
  );
}
