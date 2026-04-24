/* eslint-disable react/no-array-index-key */
import classNames from "classnames";
import EditableBookmarksGroup from "components/bookmarks/editable-group";
import EditableServicesGroup from "components/services/editable-group";
import BookmarksGroup from "components/bookmarks/group";
import ErrorBoundary from "components/errorboundry";
import QuickLaunch from "components/quicklaunch";
import ServicesGroup from "components/services/group";
import Tab, { slugifyAndEncode } from "components/tab";
import Revalidate from "components/toggles/revalidate";
import Widget from "components/widgets/widget";
import EditableWidget from "components/widgets/editable-widget";
import { EditModeManager, EditModeToolbar } from "components/edit-mode";
import { useTranslation } from "next-i18next";
import { serverSideTranslations } from "next-i18next/serverSideTranslations";
import dynamic from "next/dynamic";
import Head from "next/head";
import { useRouter } from "next/router";
import Script from "next/script";
import { useContext, useEffect, useMemo, useState } from "react";
import { BiError } from "react-icons/bi";
import useSWR, { SWRConfig } from "swr";
import { ColorContext } from "utils/contexts/color";
import { useEditMode } from "utils/contexts/edit-mode";
import { useEditManager } from "utils/contexts/edit-manager";
import { SettingsContext } from "utils/contexts/settings";
import { TabContext } from "utils/contexts/tab";
import { ThemeContext } from "utils/contexts/theme";

import { bookmarksResponse, servicesResponse, widgetsResponse } from "utils/config/api-response";
import { getSettings } from "utils/config/config";
import useWindowFocus from "utils/hooks/window-focus";
import createLogger from "utils/logger";
import themes from "utils/styles/themes";

const ThemeToggle = dynamic(() => import("components/toggles/theme"), {
  ssr: false,
});

const ColorToggle = dynamic(() => import("components/toggles/color"), {
  ssr: false,
});

const Version = dynamic(() => import("components/version"), {
  ssr: false,
});

const rightAlignedWidgets = ["weatherapi", "openweathermap", "weather", "openmeteo", "search", "datetime"];

const LANGUAGE_ALIASES = {
  "zh-cn": "zh-Hans",
};

const normalizeLanguage = (language) => {
  if (!language) return "en";
  const alias = LANGUAGE_ALIASES[language.toLowerCase()];
  return alias || language;
};

export async function getStaticProps() {
  let logger;
  try {
    logger = createLogger("index");
    const { providers, ...settings } = getSettings();

    const services = await servicesResponse();
    const bookmarks = await bookmarksResponse();
    const widgets = await widgetsResponse();
    const language = normalizeLanguage(settings.language);

    return {
      props: {
        initialSettings: settings,
        fallback: {
          "/api/services": services,
          "/api/bookmarks": bookmarks,
          "/api/widgets": widgets,
          "/api/hash": false,
        },
        ...(await serverSideTranslations(language)),
      },
    };
  } catch (e) {
    if (logger && e) {
      logger.error(e);
    }
    return {
      props: {
        initialSettings: {},
        fallback: {
          "/api/services": [],
          "/api/bookmarks": [],
          "/api/widgets": [],
          "/api/hash": false,
        },
        ...(await serverSideTranslations("en")),
      },
    };
  }
}

function Index({ initialSettings, fallback }) {
  const windowFocused = useWindowFocus();
  const [stale, setStale] = useState(false);
  const { data: errorsData } = useSWR("/api/validate");
  const { error: validateError } = errorsData || {};
  const { data: hashData, mutate: mutateHash } = useSWR("/api/hash");
  const { isEditModeEnabled } = useEditMode();

  useEffect(() => {
    if (windowFocused) {
      mutateHash();
    }
  }, [windowFocused, mutateHash]);

  useEffect(() => {
    if (hashData) {
      if (typeof window !== "undefined") {
        const previousHash = localStorage.getItem("hash");

        if (!previousHash) {
          localStorage.setItem("hash", hashData.hash);
        }

        if (previousHash && previousHash !== hashData.hash) {
          setStale(true);
          localStorage.setItem("hash", hashData.hash);

          fetch("/api/revalidate").then((res) => {
            if (res.ok) {
              window.location.reload();
            }
          });
        }
      }
    }
  }, [hashData]);

  if (validateError) {
    return (
      <div className="w-full h-screen container m-auto justify-center p-10 pointer-events-none">
        <div className="flex flex-col">
          <div className="basis-1/2 bg-theme-500 dark:bg-theme-600 text-theme-600 dark:text-theme-300 m-2 rounded-md font-mono shadow-md border-4 border-transparent">
            <div className="bg-rose-200 text-rose-800 dark:text-rose-200 dark:bg-rose-800 p-2 rounded-md font-bold">
              <BiError className="float-right w-6 h-6" />
              Error
            </div>
            <div className="p-2 text-theme-100 dark:text-theme-200">
              <pre className="opacity-50 font-bold pb-2">{validateError}</pre>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (stale) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-24 h-24 border-2 border-theme-400 border-solid rounded-full animate-spin border-t-transparent" />
      </div>
    );
  }

  if (errorsData && errorsData.length > 0) {
    return (
      <div className="w-full h-screen container m-auto justify-center p-10 pointer-events-none">
        <div className="flex flex-col">
          {errorsData.map((error, i) => (
            <div
              className="basis-1/2 bg-theme-500 dark:bg-theme-600 text-theme-600 dark:text-theme-300 m-2 rounded-md font-mono shadow-md border-4 border-transparent"
              key={i}
            >
              <div className="bg-amber-200 text-amber-800 dark:text-amber-200 dark:bg-amber-800 p-2 rounded-md font-bold">
                <BiError className="float-right w-6 h-6" />
                {error.config}
              </div>
              <div className="p-2 text-theme-100 dark:text-theme-200">
                <pre className="opacity-50 font-bold pb-2">{error.reason}</pre>
                <pre className="text-sm">{error.mark.snippet}</pre>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <SWRConfig value={{ fallback, fetcher: (resource, init) => fetch(resource, init).then((res) => res.json()) }}>
      <ErrorBoundary>
        {isEditModeEnabled && <EditModeManager />}
        <Home initialSettings={initialSettings} />
      </ErrorBoundary>
    </SWRConfig>
  );
}

const headerStyles = {
  boxed:
    "m-5 mb-0 sm:m-9 sm:mb-0 rounded-md shadow-md shadow-theme-900/10 dark:shadow-theme-900/20 bg-theme-100/20 dark:bg-white/5 p-3",
  underlined: "m-5 mb-0 sm:m-9 sm:mb-1 border-b-2 pb-4 border-theme-800 dark:border-theme-200/50",
  clean: "m-5 mb-0 sm:m-9 sm:mb-0",
  boxedWidgets: "m-5 mb-0 sm:m-9 sm:mb-0 sm:mt-1",
};

function getAllServices(services) {
  function getServices(group) {
    let nestedServices = [...group.services];
    if (group.groups.length > 0) {
      nestedServices = [...nestedServices, ...group.groups.map(getServices).flat()];
    }
    return nestedServices;
  }

  return [...services.map(getServices).flat()];
}

function Home({ initialSettings }) {
  const { i18n } = useTranslation();
  const { theme, setTheme } = useContext(ThemeContext);
  const { color, setColor } = useContext(ColorContext);
  const { settings, setSettings } = useContext(SettingsContext);
  const { activeTab, setActiveTab } = useContext(TabContext);
  const { asPath } = useRouter();
  const {
    isEditModeEnabled,
    isEditing,
    services: editModeServices,
    bookmarks: editModeBookmarks,
    widgets: editModeWidgets,
    settings: editModeSettings,
  } = useEditMode();
  const {
    handleEditWidget,
    handleDeleteWidget,
  } = useEditManager();

  useEffect(() => {
    setSettings(initialSettings);
  }, [initialSettings, setSettings]);

  const { data: apiServices } = useSWR("/api/services");
  const { data: apiBookmarks } = useSWR("/api/bookmarks");
  const { data: apiWidgets } = useSWR("/api/widgets");

  const services = isEditModeEnabled && isEditing ? editModeServices : apiServices;
  const bookmarks = isEditModeEnabled && isEditing ? editModeBookmarks : apiBookmarks;
  const widgets = isEditModeEnabled && isEditing ? editModeWidgets : apiWidgets;
  const currentSettings = isEditModeEnabled && isEditing ? editModeSettings : settings;

  const servicesAndBookmarks =
    bookmarks && services
      ? [...bookmarks.map((bg) => bg.bookmarks).flat(), ...getAllServices(services)].filter((i) => i?.href)
      : [];

  useEffect(() => {
    const language = normalizeLanguage(currentSettings.language);
    if (language) {
      i18n.changeLanguage(language);
    }

    if (currentSettings.theme && theme !== currentSettings.theme) {
      setTheme(currentSettings.theme);
    }

    if (currentSettings.color && color !== currentSettings.color) {
      setColor(currentSettings.color);
    }
  }, [i18n, currentSettings, color, setColor, theme, setTheme]);

  const [searching, setSearching] = useState(false);
  const [searchString, setSearchString] = useState("");
  const headerStyle = currentSettings?.headerStyle || "underlined";

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.target.tagName === "BODY" || e.target.id === "inner_wrapper") {
        if (
          (e.key.length === 1 &&
            e.key.match(/(\w|\s|[à-ü]|[À-Ü]|[\w\u0430-\u044f])/gi) &&
            !(e.altKey || e.ctrlKey || e.metaKey || e.shiftKey)) ||
          e.key.match(/([à-ü]|[À-Ü]|!)/g) ||
          (e.key === "v" && (e.ctrlKey || e.metaKey))
        ) {
          setSearching(true);
        } else if (e.key === "Escape") {
          setSearchString("");
          setSearching(false);
        }
      }
    }

    document.addEventListener("keydown", handleKeyDown);

    return function cleanup() {
      document.removeEventListener("keydown", handleKeyDown);
    };
  });

  const tabs = useMemo(
    () => [
      ...new Set(
        Object.keys(currentSettings.layout ?? {})
          .map((groupName) => currentSettings.layout[groupName]?.tab?.toString())
          .filter((group) => group),
      ),
    ],
    [currentSettings.layout]
  );

  useEffect(() => {
    if (!activeTab) {
      const initialTab = asPath.substring(asPath.indexOf("#") + 1);
      setActiveTab(initialTab === "/" ? slugifyAndEncode(tabs["0"]) : initialTab);
    }
  });

  const servicesAndBookmarksGroups = useMemo(() => {
    if (!services || !bookmarks) return null;

    const tabGroupFilter = (g) =>
      g && [activeTab, ""].includes(slugifyAndEncode(currentSettings.layout?.[g.name]?.tab));
    const undefinedGroupFilter = (g) => currentSettings.layout?.[g.name] === undefined;

    const layoutGroups = Object.keys(currentSettings.layout ?? {})
      .map((groupName) => services?.find((g) => g.name === groupName) ?? bookmarks?.find((b) => b.name === groupName))
      .filter(tabGroupFilter);

    if (
      !currentSettings.layout &&
      JSON.stringify(currentSettings.layout) !== JSON.stringify(initialSettings.layout)
    ) {
      return <div />;
    }

    const serviceGroups = services?.filter(tabGroupFilter).filter(undefinedGroupFilter);
    const bookmarkGroups = bookmarks.filter(tabGroupFilter).filter(undefinedGroupFilter);

    const ServiceGroupComponent = isEditModeEnabled && isEditing ? EditableServicesGroup : ServicesGroup;
    const BookmarksGroupComponent = isEditModeEnabled && isEditing ? EditableBookmarksGroup : BookmarksGroup;

    return (
      <>
        {tabs.length > 0 && (
          <div key="tabs" id="tabs" className="m-5 sm:m-9 sm:mt-4 sm:mb-0">
            <ul
              className={classNames(
                "sm:flex rounded-md bg-theme-100/20 dark:bg-white/5",
                currentSettings.cardBlur !== undefined &&
                  `backdrop-blur${currentSettings.cardBlur.length ? "-" : ""}${currentSettings.cardBlur}`
              )}
              id="myTab"
              data-tabs-toggle="#myTabContent"
              role="tablist"
            >
              {tabs.map((tab) => (
                <Tab key={tab} tab={tab} />
              ))}
            </ul>
          </div>
        )}
        {layoutGroups.length > 0 && (
          <div key="layoutGroups" id="layout-groups" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {layoutGroups.map((group) =>
              group.services ? (
                <ServiceGroupComponent
                  key={group.name}
                  group={group}
                  layout={currentSettings.layout?.[group.name]}
                  maxGroupColumns={currentSettings.fiveColumns ? 5 : currentSettings.maxGroupColumns}
                  disableCollapse={currentSettings.disableCollapse}
                  useEqualHeights={currentSettings.useEqualHeights}
                  groupsInitiallyCollapsed={currentSettings.groupsInitiallyCollapsed}
                />
              ) : (
                <BookmarksGroupComponent
                  key={group.name}
                  bookmarks={group}
                  layout={currentSettings.layout?.[group.name]}
                  disableCollapse={currentSettings.disableCollapse}
                  maxGroupColumns={currentSettings.maxBookmarkGroupColumns ?? currentSettings.maxGroupColumns}
                  groupsInitiallyCollapsed={currentSettings.groupsInitiallyCollapsed}
                />
              )
            )}
          </div>
        )}
        {serviceGroups?.length > 0 && (
          <div key="services" id="services" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {serviceGroups.map((group) => (
              <ServiceGroupComponent
                key={group.name}
                group={group}
                layout={currentSettings.layout?.[group.name]}
                maxGroupColumns={currentSettings.fiveColumns ? 5 : currentSettings.maxGroupColumns}
                disableCollapse={currentSettings.disableCollapse}
                groupsInitiallyCollapsed={currentSettings.groupsInitiallyCollapsed}
              />
            ))}
          </div>
        )}
        {bookmarkGroups?.length > 0 && (
          <div key="bookmarks" id="bookmarks" className="flex flex-wrap m-4 sm:m-8 sm:mt-4 items-start mb-2">
            {bookmarkGroups.map((group) => (
              <BookmarksGroupComponent
                key={group.name}
                bookmarks={group}
                layout={currentSettings.layout?.[group.name]}
                disableCollapse={currentSettings.disableCollapse}
                maxGroupColumns={currentSettings.maxBookmarkGroupColumns ?? currentSettings.maxGroupColumns}
                groupsInitiallyCollapsed={currentSettings.groupsInitiallyCollapsed}
                bookmarksStyle={currentSettings.bookmarksStyle}
              />
            ))}
          </div>
        )}
      </>
    );
  }, [
    tabs,
    activeTab,
    services,
    bookmarks,
    currentSettings.layout,
    currentSettings.fiveColumns,
    currentSettings.maxGroupColumns,
    currentSettings.maxBookmarkGroupColumns,
    currentSettings.disableCollapse,
    currentSettings.useEqualHeights,
    currentSettings.cardBlur,
    currentSettings.groupsInitiallyCollapsed,
    currentSettings.bookmarksStyle,
    initialSettings.layout,
    isEditModeEnabled,
    isEditing,
  ]);

  return (
    <>
      {isEditModeEnabled && <EditModeToolbar />}

      <Head>
        <title>{initialSettings.title || "Homepage"}</title>
        <meta
          name="description"
          content={
            initialSettings.description ||
            "A highly customizable homepage (or startpage / application dashboard) with Docker and service API integrations."
          }
        />
        {currentSettings.disableIndexing && <meta name="robots" content="noindex, nofollow" />}
        {currentSettings.base && <base href={currentSettings.base} />}
        {currentSettings.favicon ? (
          <>
            <link rel="icon" href={currentSettings.favicon} />
            <link rel="apple-touch-icon" sizes="180x180" href={currentSettings.favicon} />
          </>
        ) : (
          <>
            <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png?v=4" />
            <link rel="shortcut icon" href="/homepage.ico" />
            <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png?v=4" />
            <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png?v=4" />
            <link rel="mask-icon" href="/safari-pinned-tab.svg?v=4" color="#1e9cd7" />
          </>
        )}
        <meta
          name="msapplication-TileColor"
          content={themes[currentSettings.color || "slate"][currentSettings.theme || "dark"]}
        />
        <meta
          name="theme-color"
          content={themes[currentSettings.color || "slate"][currentSettings.theme || "dark"]}
        />
        <meta name="color-scheme" content="dark light"></meta>
      </Head>

      <Script src="/api/config/custom.js" />

      <div
        className={classNames(
          currentSettings.fullWidth ? "" : "container",
          "relative m-auto flex flex-col justify-start z-10 h-full min-h-screen",
          isEditModeEnabled && isEditing && "pt-16"
        )}
      >
        <QuickLaunch
          servicesAndBookmarks={servicesAndBookmarks}
          searchString={searchString}
          setSearchString={setSearchString}
          isOpen={searching}
          setSearching={setSearching}
        />
        <div
          id="information-widgets"
          className={classNames(
            "flex flex-row flex-wrap justify-between z-20",
            headerStyles[headerStyle],
            currentSettings.cardBlur !== undefined &&
              headerStyle === "boxed" &&
              `backdrop-blur${currentSettings.cardBlur.length ? "-" : ""}${currentSettings.cardBlur}`
          )}
        >
          <div id="widgets-wrap" className={classNames("flex flex-row w-full flex-wrap justify-between gap-x-2")}>
            {widgets && (
              <>
                {widgets
                  .filter((widget) => !rightAlignedWidgets.includes(widget.type))
                  .map((widget, i) => {
                    const WidgetComponent = isEditModeEnabled && isEditing ? EditableWidget : Widget;
                    return (
                      <WidgetComponent
                        key={i}
                        widget={widget}
                        style={{ header: headerStyle, isRightAligned: false, cardBlur: currentSettings.cardBlur }}
                        onEdit={handleEditWidget}
                        onDelete={handleDeleteWidget}
                        index={i}
                      />
                    );
                  })}

                <div
                  id="information-widgets-right"
                  className={classNames(
                    "m-auto flex flex-wrap grow sm:basis-auto justify-between md:justify-end",
                    "m-auto flex flex-wrap grow sm:basis-auto justify-between md:justify-end gap-x-2"
                  )}
                >
                  {widgets
                    .filter((widget) => rightAlignedWidgets.includes(widget.type))
                    .map((widget, i) => {
                      const WidgetComponent = isEditModeEnabled && isEditing ? EditableWidget : Widget;
                      return (
                        <WidgetComponent
                          key={i}
                          widget={widget}
                          style={{ header: headerStyle, isRightAligned: true, cardBlur: currentSettings.cardBlur }}
                          onEdit={handleEditWidget}
                          onDelete={handleDeleteWidget}
                          index={i + widgets.filter((w) => !rightAlignedWidgets.includes(w.type)).length}
                        />
                      );
                    })}
                </div>
              </>
            )}
          </div>
        </div>

        {servicesAndBookmarksGroups}

        <div id="footer" className="flex flex-col mt-auto p-8 w-full">
          <div id="style" className="flex w-full justify-end">
            {!currentSettings?.color && <ColorToggle />}
            <Revalidate />
            {!currentSettings.theme && <ThemeToggle />}
          </div>

          <div id="version" className="flex mt-4 w-full justify-end">
            {!currentSettings.hideVersion && (
              <Version disableUpdateCheck={currentSettings.disableUpdateCheck} />
            )}
          </div>
        </div>
      </div>
    </>
  );
}

export default function Wrapper({ initialSettings, fallback }) {
  const { theme } = useContext(ThemeContext);
  const { color } = useContext(ColorContext);
  let backgroundImage = "";
  let opacity = initialSettings?.backgroundOpacity ?? 0;
  let backgroundBlur = false;
  let backgroundSaturate = false;
  let backgroundBrightness = false;
  if (initialSettings?.background) {
    const bg = initialSettings.background;
    if (typeof bg === "object") {
      backgroundImage = bg.image || "";
      if (bg.opacity !== undefined) {
        opacity = 1 - bg.opacity / 100;
      }
      backgroundBlur = bg.blur !== undefined;
      backgroundSaturate = bg.saturate !== undefined;
      backgroundBrightness = bg.brightness !== undefined;
    } else {
      backgroundImage = bg;
    }
  }

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    html.classList.remove("dark", "scheme-dark", "scheme-light");
    html.classList.toggle("dark", theme === "dark");
    html.classList.add(theme === "dark" ? "scheme-dark" : "scheme-light");

    const desiredThemeClass = `theme-${color || initialSettings.color || "slate"}`;
    const themeClassesToRemove = Array.from(html.classList).filter(
      (cls) => cls.startsWith("theme-") && cls !== desiredThemeClass
    );
    if (themeClassesToRemove.length) {
      html.classList.remove(...themeClassesToRemove);
    }
    if (!html.classList.contains(desiredThemeClass)) {
      html.classList.add(desiredThemeClass);
    }

    body.style.backgroundImage = "";
    body.style.backgroundColor = "";
    body.style.backgroundAttachment = "";
  }, [backgroundImage, opacity, theme, color, initialSettings.color]);

  return (
    <>
      {backgroundImage && (
        <div
          id="background"
          aria-hidden="true"
          style={{
            backgroundImage: `linear-gradient(rgb(var(--bg-color) / ${opacity}), rgb(var(--bg-color) / ${opacity})), url('${backgroundImage}')`,
          }}
        />
      )}
      <div id="page_wrapper" className="relative h-full">
        <div
          id="inner_wrapper"
          tabIndex="-1"
          className={classNames(
            "w-full h-full overflow-auto",
            backgroundBlur &&
              `backdrop-blur${initialSettings.background.blur?.length ? `-${initialSettings.background.blur}` : ""}`,
            backgroundSaturate && `backdrop-saturate-${initialSettings.background.saturate}`,
            backgroundBrightness && `backdrop-brightness-${initialSettings.background.brightness}`
          )}
        >
          <Index initialSettings={initialSettings} fallback={fallback} />
        </div>
      </div>
    </>
  );
}
