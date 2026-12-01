const SIDEBAR_STATE_SCRIPT = `
try {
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
} catch {}
`;

export default function SidebarStateScript() {
  return <script dangerouslySetInnerHTML={{ __html: SIDEBAR_STATE_SCRIPT }} />;
}
