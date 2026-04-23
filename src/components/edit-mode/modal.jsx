import { Dialog, Transition } from "@headlessui/react";
import classNames from "classnames";
import { useTranslation } from "next-i18next";
import { Fragment, useState } from "react";
import { BiX, BiSave, BiTrash } from "react-icons/bi";

export default function EditModal({ isOpen, onClose, onSave, onDelete, title, children, showDelete = false }) {
  const { t } = useTranslation();

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/50" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4 text-center">
            <Transition.Child
              as={Fragment}
              enter="ease-out duration-300"
              enterFrom="opacity-0 scale-95"
              enterTo="opacity-100 scale-100"
              leave="ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-95"
            >
              <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-theme-100 dark:bg-theme-800 p-6 text-left align-middle shadow-xl transition-all">
                <div className="flex items-center justify-between mb-4">
                  <Dialog.Title
                    as="h3"
                    className="text-lg font-medium leading-6 text-theme-900 dark:text-theme-100"
                  >
                    {title}
                  </Dialog.Title>
                  <button
                    type="button"
                    onClick={onClose}
                    className="p-2 rounded-full hover:bg-theme-200 dark:hover:bg-theme-700 text-theme-600 dark:text-theme-400"
                  >
                    <BiX className="w-5 h-5" />
                  </button>
                </div>

                <div className="max-h-[60vh] overflow-y-auto">
                  {children}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  {showDelete ? (
                    <button
                      type="button"
                      onClick={onDelete}
                      className={classNames(
                        "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md",
                        "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400",
                        "hover:bg-red-200 dark:hover:bg-red-900/50"
                      )}
                    >
                      <BiTrash className="w-4 h-4" />
                      {t("Delete")}
                    </button>
                  ) : (
                    <div />
                  )}
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={onClose}
                      className={classNames(
                        "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md",
                        "bg-theme-200 text-theme-700 dark:bg-theme-700 dark:text-theme-300",
                        "hover:bg-theme-300 dark:hover:bg-theme-600"
                      )}
                    >
                      {t("Cancel")}
                    </button>
                    <button
                      type="button"
                      onClick={onSave}
                      className={classNames(
                        "inline-flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-md",
                        "bg-theme-500 text-white",
                        "hover:bg-theme-600"
                      )}
                    >
                      <BiSave className="w-4 h-4" />
                      {t("Save")}
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
