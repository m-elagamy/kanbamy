const AUTH_HINT_SCRIPT = `
try {
  var cookies = document.cookie.split(";");
  var isSignedIn = false;
  for (var i = 0; i < cookies.length; i++) {
    var cookie = cookies[i].trim();
    if (
      cookie.indexOf("__client_uat=") === 0 ||
      cookie.indexOf("__client_uat_") === 0
    ) {
      var eqIndex = cookie.indexOf("=");
      if (eqIndex !== -1) {
        var value = Number(cookie.slice(eqIndex + 1));
        if (value > 0) {
          isSignedIn = true;
          break;
        }
      }
    }
  }
  if (isSignedIn) {
    document.documentElement.dataset.authHint = "signed-in";
  }
} catch {}
`;

export default function AuthHintScript() {
  return <script dangerouslySetInnerHTML={{ __html: AUTH_HINT_SCRIPT }} />;
}
