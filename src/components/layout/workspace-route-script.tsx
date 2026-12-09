const WORKSPACE_ROUTE_SCRIPT = `
try {
  var p = window.location.pathname;
  var route = "";
  if (p === "/dashboard/tasks") {
    route = "tasks";
  } else if (p === "/dashboard/boards") {
    route = "boards";
  } else if ((p.indexOf("/dashboard/") === 0 && p !== "/dashboard/") || p === "/demo") {
    route = "board";
  }
  if (route) {
    document.documentElement.dataset.workspaceRoute = route;
  }
  if (p === "/dashboard" || p.indexOf("/dashboard/") === 0) {
    var countMatch = document.cookie.match(/(?:^|;\\s*)sidebar_boards_count=([0-6])/);
    if (countMatch) {
      document.documentElement.dataset.sidebarBoardsCount = countMatch[1];
    }
  }
  if (p === "/dashboard" || p === "/demo/overview") {
    try {
      var aBase = p === "/demo/overview" ? "/demo" : "/dashboard";
      var aCount = localStorage.getItem("kanbamy_attention_count:" + aBase);
      if (
        aCount === "0" ||
        aCount === "1" ||
        aCount === "2" ||
        aCount === "3"
      ) {
        document.documentElement.dataset.attentionSkeletonCount = aCount;
      }
    } catch {}
  }
  if (p === "/dashboard/tasks" || p === "/demo/tasks") {
    try {
      var tCount = localStorage.getItem("kanbamy_tasks_count:" + p + window.location.search);
      if (tCount !== null) {
        var n = Number(tCount);
        if (n >= 1 && n <= 20) {
          document.documentElement.dataset.tasksSkeletonCount = String(n);
        }
      }
    } catch {}
  }
} catch {}
`;

export default function WorkspaceRouteScript() {
  return <script dangerouslySetInnerHTML={{ __html: WORKSPACE_ROUTE_SCRIPT }} />;
}
