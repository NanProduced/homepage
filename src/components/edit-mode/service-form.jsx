import { useTranslation } from "next-i18next";
import { useState } from "react";

import EditModal from "./modal";

export default function ServiceEditModal({ isOpen, onClose, onSave, onDelete, service, groupName }) {
  const { t } = useTranslation();
  const [formData, setFormData] = useState({
    name: service?.name || "",
    href: service?.href || "",
    description: service?.description || "",
    icon: service?.icon || "",
    ping: service?.ping || false,
    siteMonitor: service?.siteMonitor || "",
    target: service?.target || "",
    weight: service?.weight || 0,
    container: service?.container || "",
    server: service?.server || "",
    app: service?.app || "",
    namespace: service?.namespace || "",
    podSelector: service?.podSelector || "",
    proxmoxNode: service?.proxmoxNode || "",
    proxmoxVMID: service?.proxmoxVMID || "",
    proxmoxType: service?.proxmoxType || "",
    showStats: service?.showStats ?? undefined,
    statusStyle: service?.statusStyle || undefined,
  });

  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = () => {
    const cleanedData = { ...formData };
    Object.keys(cleanedData).forEach((key) => {
      if (cleanedData[key] === "" || cleanedData[key] === null || cleanedData[key] === undefined) {
        delete cleanedData[key];
      }
    });
    onSave?.(cleanedData);
  };

  const handleDelete = () => {
    onDelete?.(service, groupName);
  };

  return (
    <EditModal
      isOpen={isOpen}
      onClose={onClose}
      onSave={handleSave}
      onDelete={handleDelete}
      title={service ? t("Edit Service") : t("Add Service")}
      showDelete={!!service}
    >
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Name")} *
          </label>
          <input
            type="text"
            value={formData.name}
            onChange={(e) => handleChange("name", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("Enter service name")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("URL")}
          </label>
          <input
            type="url"
            value={formData.href}
            onChange={(e) => handleChange("href", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("http://localhost/")}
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
            placeholder={t("Enter description")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Icon")}
          </label>
          <input
            type="text"
            value={formData.icon}
            onChange={(e) => handleChange("icon", e.target.value)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            placeholder={t("e.g., ./my-icon.png or homepage")}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
            {t("Link Target")}
          </label>
          <select
            value={formData.target || ""}
            onChange={(e) => handleChange("target", e.target.value || undefined)}
            className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
          >
            <option value="">{t("Default")}</option>
            <option value="_blank">{t("New Window")} (_blank)</option>
            <option value="_self">{t("Same Window")} (_self)</option>
            <option value="_parent">{t("Parent Frame")} (_parent)</option>
            <option value="_top">{t("Top Frame")} (_top)</option>
          </select>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3">
            {t("Status & Monitoring")}
          </h4>

          <div className="flex items-center gap-2 mb-3">
            <input
              type="checkbox"
              id="ping"
              checked={formData.ping}
              onChange={(e) => handleChange("ping", e.target.checked)}
              className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
            />
            <label htmlFor="ping" className="text-sm text-theme-700 dark:text-theme-300">
              {t("Enable Ping Monitoring")}
            </label>
          </div>

          <div className="mb-3">
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("Site Monitor URL")}
            </label>
            <input
              type="url"
              value={formData.siteMonitor}
              onChange={(e) => handleChange("siteMonitor", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              placeholder={t("http://localhost/health")}
            />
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
              <option value="">{t("Default")}</option>
              <option value="dot">{t("Dot")}</option>
              <option value="label">{t("Label")}</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3">
            {t("Docker / Container Stats")}
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Container Name")}
              </label>
              <input
                type="text"
                value={formData.container}
                onChange={(e) => handleChange("container", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("my-container")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Server")}
              </label>
              <input
                type="text"
                value={formData.server}
                onChange={(e) => handleChange("server", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("local")}
              />
            </div>
          </div>

          <div className="flex items-center gap-2 mt-3">
            <input
              type="checkbox"
              id="showStats"
              checked={formData.showStats ?? false}
              onChange={(e) => handleChange("showStats", e.target.checked)}
              className="w-4 h-4 rounded border-theme-300 text-theme-600 focus:ring-theme-500"
            />
            <label htmlFor="showStats" className="text-sm text-theme-700 dark:text-theme-300">
              {t("Show Stats by Default")}
            </label>
          </div>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3">
            {t("Kubernetes")}
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("App Name")}
              </label>
              <input
                type="text"
                value={formData.app}
                onChange={(e) => handleChange("app", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("my-app")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Namespace")}
              </label>
              <input
                type="text"
                value={formData.namespace}
                onChange={(e) => handleChange("namespace", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("default")}
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("Pod Selector")}
            </label>
            <input
              type="text"
              value={formData.podSelector}
              onChange={(e) => handleChange("podSelector", e.target.value)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              placeholder={t("app=my-app")}
            />
          </div>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3">
            {t("Proxmox")}
          </h4>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("Node")}
              </label>
              <input
                type="text"
                value={formData.proxmoxNode}
                onChange={(e) => handleChange("proxmoxNode", e.target.value)}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("node1")}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                {t("VM ID")}
              </label>
              <input
                type="number"
                value={formData.proxmoxVMID}
                onChange={(e) => handleChange("proxmoxVMID", parseInt(e.target.value) || "")}
                className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
                placeholder={t("100")}
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("VM Type")}
            </label>
            <select
              value={formData.proxmoxType || ""}
              onChange={(e) => handleChange("proxmoxType", e.target.value || undefined)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
            >
              <option value="">{t("Default")}</option>
              <option value="qemu">{t("QEMU VM")}</option>
              <option value="lxc">{t("LXC Container")}</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-theme-300 dark:border-theme-600">
          <h4 className="text-sm font-medium text-theme-700 dark:text-theme-300 mb-3">
            {t("Ordering")}
          </h4>
          <div>
            <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
              {t("Weight")}
            </label>
            <input
              type="number"
              value={formData.weight}
              onChange={(e) => handleChange("weight", parseInt(e.target.value) || 0)}
              className="w-full px-3 py-2 rounded-md border border-theme-300 dark:border-theme-600 bg-theme-50 dark:bg-theme-900 text-theme-900 dark:text-theme-100 focus:ring-2 focus:ring-theme-500 focus:border-transparent"
              placeholder={t("100")}
            />
            <p className="text-xs text-theme-500 dark:text-theme-400 mt-1">
              {t("Lower numbers appear first. Default: 100")}
            </p>
          </div>
        </div>
      </div>
    </EditModal>
  );
}
