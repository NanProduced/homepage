import { useTranslation } from "next-i18next";
import { useState } from "react";

import EditModal from "./modal";

export default function SettingsEditModal({ isOpen, onClose, onSave, settings }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    title: settings?.title || "",
    description: settings?.description || "",
    language: settings?.language || "",
    theme: settings?.theme || "",
    color: settings?.color || "",
    headerStyle: settings?.headerStyle || "",
    target: settings?.target || "",
    disableCollapse: settings?.disableCollapse ?? false,
    useEqualHeights: settings?.useEqualHeights ?? false,
    maxGroupColumns: settings?.maxGroupColumns || undefined,
    maxBookmarkGroupColumns: settings?.maxBookmarkGroupColumns || undefined,
    fiveColumns: settings?.fiveColumns ?? false,
    bookmarksStyle: settings?.bookmarksStyle || "",
    hideVersion: settings?.hideVersion ?? false,
    disableUpdateCheck: settings?.disableUpdateCheck ?? false,
    showStats: settings?.showStats ?? false,
    statusStyle: settings?.statusStyle || "",
    cardBlur: settings?.cardBlur || "",
    disableIndexing: settings?.disableIndexing ?? false,
    groupsInitiallyCollapsed: settings?.groupsInitiallyCollapsed ?? false,
    fullWidth: settings?.fullWidth ?? false,
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const cleanedData = { ...formData };
    Object.keys(cleanedData).forEach((key) => {
      if (
        cleanedData[key] === "" ||
        cleanedData[key] === null ||
        cleanedData[key] === undefined ||
        (typeof cleanedData[key] === "boolean" && key !== "disableCollapse" && key !== "useEqualHeights" && key !== "fiveColumns" && key !== "hideVersion" && key !== "disableUpdateCheck" && key !== "showStats" && key !== "disableIndexing" && key !== "groupsInitiallyCollapsed" && key !== "fullWidth")
      ) {
        delete cleanedData[key];
      }
    });
    onSave?.(cleanedData);
  };

  return (
    <EditModal
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
      title={t("Edit Global Settings")}
      showDelete={false}
    >
      <div className="space-y-6">
        <div>
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3 border-b border-theme-300 dark:border-theme-600 pb-2">
            {t("Basic Settings")}
          </h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Title")}
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => handleChange("title", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("Homepage")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Description")}
              </label>
              <input
                type="text"
                value={formData.description}
                onChange={(e) => handleChange("description", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("A customizable homepage")}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Language")}
              </label>
              <select
                value={formData.language || ""}
                onChange={(e) => handleChange("language", e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              >
                <option value="">{t("Default (English)")}</option>
                <option value="zh-Hans">{t("简体中文")}</option>
                <option value="zh-Hant">{t("繁體中文")}</option>
                <option value="de">{t("Deutsch")}</option>
                <option value="es">{t("Español")}</option>
                <option value="fr">{t("Français")}</option>
                <option value="it">{t("Italiano")}</option>
                <option value="ja">{t("日本語")}</option>
                <option value="ko">{t("한국어")}</option>
                <option value="nl">{t("Nederlands")}</option>
                <option value="pl">{t("Polski")}</option>
                <option value="pt">{t("Português")}</option>
                <option value="pt-BR">{t("Português (Brasil)")}</option>
                <option value="ru">{t("Русский")}</option>
                <option value="sv">{t("Svenska")}</option>
                <option value="tr">{t("Türkçe")}</option>
              </select>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3 border-b border-theme-300 dark:border-theme-600 pb-2">
            {t("Appearance")}
          </h4>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                  {t("Theme")}
                </label>
                <select
                  value={formData.theme || ""}
                  onChange={(e) => handleChange("theme", e.target.value || undefined)}
                  className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                >
                  <option value="">{t("Auto")}</option>
                  <option value="light">{t("Light")}</option>
                  <option value="dark">{t("Dark")}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                  {t("Color Scheme")}
                </label>
                <select
                  value={formData.color || ""}
                  onChange={(e) => handleChange("color", e.target.value || undefined)}
                  className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                >
                  <option value="">{t("Slate (Default)")}</option>
                  <option value="amber">{t("Amber")}</option>
                  <option value="blue">{t("Blue")}</option>
                  <option value="cyan">{t("Cyan")}</option>
                  <option value="emerald">{t("Emerald")}</option>
                  <option value="fuchsia">{t("Fuchsia")}</option>
                  <option value="gray">{t("Gray")}</option>
                  <option value="green">{t("Green")}</option>
                  <option value="indigo">{t("Indigo")}</option>
                  <option value="lime">{t("Lime")}</option>
                  <option value="orange">{t("Orange")}</option>
                  <option value="pink">{t("Pink")}</option>
                  <option value="purple">{t("Purple")}</option>
                  <option value="red">{t("Red")}</option>
                  <option value="rose">{t("Rose")}</option>
                  <option value="sky">{t("Sky")}</option>
                  <option value="teal">{t("Teal")}</option>
                  <option value="violet">{t("Violet")}</option>
                  <option value="yellow">{t("Yellow")}</option>
                  <option value="zinc">{t("Zinc")}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Header Style")}
              </label>
              <select
                value={formData.headerStyle || ""}
                onChange={(e) => handleChange("headerStyle", e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              >
                <option value="">{t("Underlined (Default)")}</option>
                <option value="boxed">{t("Boxed")}</option>
                <option value="clean">{t("Clean")}</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Card Blur")}
              </label>
              <select
                value={formData.cardBlur || ""}
                onChange={(e) => handleChange("cardBlur", e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              >
                <option value="">{t("None (Default)")}</option>
                <option value="sm">{t("Small")}</option>
                <option value="md">{t("Medium")}</option>
                <option value="lg">{t("Large")}</option>
                <option value="xl">{t("Extra Large")}</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                  {t("Max Group Columns")}
                </label>
                <input
                  type="number"
                  value={formData.maxGroupColumns || ""}
                  onChange={(e) => handleChange("maxGroupColumns", e.target.value ? parseInt(e.target.value) : undefined)}
                  className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                  placeholder="4"
                  min="1"
                  max="6"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                  {t("Bookmarks Style")}
                </label>
                <select
                  value={formData.bookmarksStyle || ""}
                  onChange={(e) => handleChange("bookmarksStyle", e.target.value || undefined)}
                  className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                >
                  <option value="">{t("Default")}</option>
                  <option value="row">{t("Row (Icons Only)")}</option>
                </select>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="fullWidth"
                  checked={formData.fullWidth}
                  onChange={(e) => handleChange("fullWidth", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="fullWidth" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Full Width Layout")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="fiveColumns"
                  checked={formData.fiveColumns}
                  onChange={(e) => handleChange("fiveColumns", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="fiveColumns" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Enable Five Columns Layout")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="useEqualHeights"
                  checked={formData.useEqualHeights}
                  onChange={(e) => handleChange("useEqualHeights", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="useEqualHeights" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Use Equal Heights")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="disableCollapse"
                  checked={formData.disableCollapse}
                  onChange={(e) => handleChange("disableCollapse", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="disableCollapse" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Disable Collapse")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="groupsInitiallyCollapsed"
                  checked={formData.groupsInitiallyCollapsed}
                  onChange={(e) => handleChange("groupsInitiallyCollapsed", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="groupsInitiallyCollapsed" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Groups Initially Collapsed")}
                </label>
              </div>
            </div>
          </div>
        </div>

        <div>
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3 border-b border-theme-300 dark:border-theme-600 pb-2">
            {t("Behavior")}
          </h4>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Default Link Target")}
              </label>
              <select
                value={formData.target || ""}
                onChange={(e) => handleChange("target", e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              >
                <option value="">{t("New Window")} (_blank)</option>
                <option value="_self">{t("Same Window")} (_self)</option>
                <option value="_parent">{t("Parent Frame")} (_parent)</option>
                <option value="_top">{t("Top Frame")} (_top)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Status Style")}
              </label>
              <select
                value={formData.statusStyle || ""}
                onChange={(e) => handleChange("statusStyle", e.target.value || undefined)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              >
                <option value="">{t("Default (Dot)")}</option>
                <option value="label">{t("Label")}</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="showStats"
                  checked={formData.showStats}
                  onChange={(e) => handleChange("showStats", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="showStats" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Show Stats by Default")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="hideVersion"
                  checked={formData.hideVersion}
                  onChange={(e) => handleChange("hideVersion", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="hideVersion" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Hide Version")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="disableUpdateCheck"
                  checked={formData.disableUpdateCheck}
                  onChange={(e) => handleChange("disableUpdateCheck", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="disableUpdateCheck" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Disable Update Check")}
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="disableIndexing"
                  checked={formData.disableIndexing}
                  onChange={(e) => handleChange("disableIndexing", e.target.checked)}
                  className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
                />
                <label htmlFor="disableIndexing" className="text-sm text-theme-700 dark:text-theme-300">
                  {t("Disable Search Engine Indexing")}
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>
    </EditModal>
  );
}
