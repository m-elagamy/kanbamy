const SIDEBAR_STATE_SCRIPT = `
try {
  var path = window.location.pathname;
  if (path.indexOf("/dashboard") === 0 || path.indexOf("/demo") === 0) {
    var match = document.cookie.match(/(?:^|;\\s*)sidebar_state=([^;]*)/);
    var isOpen = Boolean(match && match[1] === "true");
    document.documentElement.dataset.sidebarOpen = isOpen ? "true" : "false";
    if (isOpen) {
      var sidebar = document.querySelector('[data-slot="sidebar"]');
      if (sidebar) {
        sidebar.setAttribute("data-state", "expanded");
        sidebar.setAttribute("data-collapsible", "");
      }
    }
    if (
      path === "/dashboard" ||
      path === "/dashboard/tasks" ||
      path === "/demo/overview" ||
      path === "/demo/tasks"
    ) {
      var activeLink = document.querySelector(
        'a[data-sidebar="menu-button"][href="' + path + '"]',
      );
      if (activeLink) {
        activeLink.setAttribute("data-active", "true");
      }
    }
  }
} catch {}
`;

export default function SidebarStateScript() {
  return <script dangerouslySetInnerHTML={{ __html: SIDEBAR_STATE_SCRIPT }} />;
}
