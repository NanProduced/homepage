import { Dialog, Transition } from "@headlessui/react";
import { Fragment, useState } from "react";
import { BiCheck, BiX } from "react-icons/bi";

const WIDGET_TYPES = [
  { label: "Datetime", value: "datetime" },
  { label: "Greeting", value: "greeting" },
  { label: "Logo", value: "logo" },
  { label: "Search", value: "search" },
  { label: "Weather API", value: "weatherapi" },
  { label: "OpenWeatherMap", value: "openweathermap" },
  { label: "Open-Meteo", value: "openmeteo" },
  { label: "Resources", value: "resources" },
  { label: "Glances", value: "glances" },
  { label: "Longhorn", value: "longhorn" },
  { label: "Kubernetes", value: "kubernetes" },
  { label: "Unifi Console", value: "unifi_console" },
  { label: "Stocks", value: "stocks" },
];

const WIDGET_OPTIONS = {
  search: [
    { label: "URL", name: "url", type: "text", placeholder: "https://www.google.com/search?q=" },
    { label: "Suggestion URL", name: "suggestionUrl", type: "text", placeholder: "https://www.google.com/complete/search" },
    { label: "Focus", name: "focus", type: "checkbox" },
  ],
  weatherapi: [
    { label: "API Key", name: "apiKey", type: "text", placeholder: "your-api-key" },
    { label: "Location", name: "location", type: "text", placeholder: "auto:ip" },
    { label: "Units", name: "units", type: "select", options: [
      { label: "Metric (C)", value: "metric" },
      { label: "Imperial (F)", value: "imperial" },
    ]},
  ],
  openweathermap: [
    { label: "API Key", name: "apiKey", type: "text", placeholder: "your-api-key" },
    { label: "Location", name: "location", type: "text", placeholder: "Latitude,Longitude" },
    { label: "Units", name: "units", type: "select", options: [
      { label: "Metric (C)", value: "metric" },
      { label: "Imperial (F)", value: "imperial" },
    ]},
  ],
  openmeteo: [
    { label: "Location", name: "location", type: "text", placeholder: "Latitude,Longitude" },
    { label: "Units", name: "units", type: "select", options: [
      { label: "Metric (C)", value: "metric" },
      { label: "Imperial (F)", value: "imperial" },
    ]},
  ],
  glances: [
    { label: "URL", name: "url", type: "text", placeholder: "http://localhost:61208" },
    { label: "Version", name: "version", type: "text", placeholder: "3" },
    { label: "Username", name: "username", type: "text", placeholder: "admin" },
    { label: "Password", name: "password", type: "password", placeholder: "password" },
  ],
  datetime: [
    { label: "Timezone", name: "timezone", type: "text", placeholder: "America/New_York" },
    { label: "Format", name: "format", type: "text", placeholder: "LLLL" },
    { label: "Hide Time", name: "hideTime", type: "checkbox" },
    { label: "Hide Date", name: "hideDate", type: "checkbox" },
  ],
  greeting: [
    { label: "Greeting", name: "greeting", type: "text", placeholder: "Welcome" },
  ],
  logo: [
    { label: "URL", name: "url", type: "text", placeholder: "https://example.com" },
    { label: "Style", name: "style", type: "select", options: [
      { label: "Auto", value: "auto" },
      { label: "Dark", value: "dark" },
      { label: "Light", value: "light" },
    ]},
  ],
  resources: [
    { label: "Disk", name: "disk", type: "text", placeholder: "/" },
    { label: "Uptime", name: "uptime", type: "checkbox" },
    { label: "CPU", name: "cpu", type: "checkbox" },
    { label: "Memory", name: "memory", type: "checkbox" },
    { label: "Network", name: "network", type: "checkbox" },
  ],
  longhorn: [
    { label: "URL", name: "url", type: "text", placeholder: "http://longhorn-dashboard.longhorn-system.svc.cluster.local" },
  ],
  kubernetes: [
    { label: "URL", name: "url", type: "text", placeholder: "https://kubernetes.default.svc.cluster.local" },
  ],
  unifi_console: [
    { label: "URL", name: "url", type: "text", placeholder: "https://unifi-console" },
    { label: "Username", name: "username", type: "text", placeholder: "admin" },
    { label: "Password", name: "password", type: "password", placeholder: "password" },
  ],
  stocks: [
    { label: "Stocks", name: "stocks", type: "text", placeholder: "AAPL,MSFT,GOOGL" },
  ],
};

export default function WidgetEditForm({ isOpen, onClose, onSave, onDelete, widget }) {
  const [type, setType] = useState(widget?.type || "datetime");
  const [options, setOptions] = useState(widget?.options || {});

  const handleOptionChange = (name, value) => {
    setOptions({ ...options, [name]: value });
  };

  const handleSave = () => {
    const result = {
      type,
      options: {
        ...options,
        index: widget?.options?.index,
      },
    };
    onSave(result);
  };

  const availableOptions = WIDGET_OPTIONS[type] || [];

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
          <div className="fixed inset-0 bg-black/40" />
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
              <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white dark:bg-theme-800 p-6 text-left align-middle shadow-xl transition-all">
                <Dialog.Title
                  as="h3"
                  className="text-lg font-medium leading-6 text-theme-900 dark:text-theme-100"
                >
                  {widget ? "Edit Widget" : "Add Widget"}
                </Dialog.Title>

                <div className="mt-4 space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                      Widget Type
                    </label>
                    <select
                      value={type}
                      onChange={(e) => setType(e.target.value)}
                      className="w-full px-3 py-2 rounded-md bg-theme-100 dark:bg-theme-900 text-theme-900 dark:text-theme-100 border border-theme-300 dark:border-theme-600 focus:outline-none focus:ring-2 focus:ring-theme-500"
                    >
                      {WIDGET_TYPES.map((w) => (
                        <option key={w.value} value={w.value}>
                          {w.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  {availableOptions.map((opt) => (
                    <div key={opt.name}>
                      <label className="block text-sm font-medium text-theme-700 dark:text-theme-300 mb-1">
                        {opt.label}
                      </label>
                      {opt.type === "checkbox" ? (
                        <input
                          type="checkbox"
                          checked={options[opt.name] || false}
                          onChange={(e) => handleOptionChange(opt.name, e.target.checked)}
                          className="w-4 h-4 rounded bg-theme-100 dark:bg-theme-900 border-theme-300 dark:border-theme-600 text-theme-500 focus:ring-theme-500"
                        />
                      ) : opt.type === "select" ? (
                        <select
                          value={options[opt.name] || ""}
                          onChange={(e) => handleOptionChange(opt.name, e.target.value)}
                          className="w-full px-3 py-2 rounded-md bg-theme-100 dark:bg-theme-900 text-theme-900 dark:text-theme-100 border border-theme-300 dark:border-theme-600 focus:outline-none focus:ring-2 focus:ring-theme-500"
                        >
                          <option value="">Select...</option>
                          {opt.options?.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={opt.type || "text"}
                          value={options[opt.name] || ""}
                          onChange={(e) => handleOptionChange(opt.name, e.target.value)}
                          placeholder={opt.placeholder}
                          className="w-full px-3 py-2 rounded-md bg-theme-100 dark:bg-theme-900 text-theme-900 dark:text-theme-100 border border-theme-300 dark:border-theme-600 focus:outline-none focus:ring-2 focus:ring-theme-500"
                        />
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <div>
                    {widget && onDelete && (
                      <button
                        type="button"
                        onClick={() => onDelete(widget)}
                        className="inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-red-700 dark:text-red-400 bg-red-100 dark:bg-red-900/30 hover:bg-red-200 dark:hover:bg-red-800/40 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                      >
                        <BiTrash className="w-4 h-4 mr-1" />
                        Delete
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={onClose}
                      className="inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-theme-700 dark:text-theme-300 bg-theme-100 dark:bg-theme-700 hover:bg-theme-200 dark:hover:bg-theme-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-theme-500"
                    >
                      <BiX className="w-4 h-4 mr-1" />
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleSave}
                      className="inline-flex justify-center rounded-md border border-transparent px-4 py-2 text-sm font-medium text-white bg-green-500 hover:bg-green-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                    >
                      <BiCheck className="w-4 h-4 mr-1" />
                      Save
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
