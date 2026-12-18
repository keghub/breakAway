using System.Configuration;
using System.Text;
using System.Web;

namespace Web
{
    /// <summary>
    /// Renders script tags that load a React app from the Vite dev server.
    /// Pure is a local educational project, so there is no production bundle.
    /// </summary>
    public static class ViteReactHelper
    {
        private const string ViteClientInjectedKey = "__ViteClientInjected";

        private static string ViteDevServerUrl =>
            ConfigurationManager.AppSettings["ViteDevServerUrl"];

        /// <param name="devEntryPath">Entry path relative to the ReactApp folder, e.g. "src/apps/dummy/main.tsx".</param>
        public static IHtmlString RenderScript(string devEntryPath)
        {
            var sb = new StringBuilder();

            // The Vite client and React Fast Refresh preamble are normally injected by Vite
            // into HTML it serves itself. Our HTML comes from ASP.NET, so add them manually (once per request).
            if (HttpContext.Current.Items[ViteClientInjectedKey] == null)
            {
                sb.AppendLine($"<script type=\"module\" src=\"{ViteDevServerUrl}/@vite/client\"></script>");
                sb.AppendLine($@"<script type=""module"">
import RefreshRuntime from '{ViteDevServerUrl}/@react-refresh'
RefreshRuntime.injectIntoGlobalHook(window)
window.$RefreshReg$ = () => {{}}
window.$RefreshSig$ = () => (type) => type
window.__vite_plugin_react_preamble_installed__ = true
</script>");
                HttpContext.Current.Items[ViteClientInjectedKey] = true;
            }

            sb.AppendLine($"<script type=\"module\" src=\"{ViteDevServerUrl}/{devEntryPath}\"></script>");

            return new HtmlString(sb.ToString());
        }
    }
}
