# Breakaway Pure

Educational ASP.NET MVC project (.NET Framework 4.8) with React pages embedded in MVC views.

## Running the React app

**You MUST run the Vite dev server when working with React pages.** Without it the React pages are blank.

Prerequisite: Node.js LTS (v20 or later) and npm.

```bash
cd Pure/Web/ReactApp
npm install   # first time only
npm run dev   # starts the Vite dev server on http://localhost:5173
```

Keep that terminal running. Edits to files under `ReactApp/src` hot-reload in the browser without a rebuild.

## How it works

- `Web/ReactApp` is a Vite + React + TypeScript project, set up as in our other MVC web projects. Each page is an app under `src/apps/<app-name>/` with a `main.tsx` that mounts into `<div id="<app-name>">`.
- An MVC view loads the app with `@ViteReactHelper.RenderScript("src/apps/<app-name>/main.tsx")`, which points at the dev server (`ViteDevServerUrl` in `Web.config`, must match the port in `vite.config.ts`).
- There is no production build. `npm run build` only type-checks, and `npm run lint` runs eslint.

## The customer app

The React version of the customer list/add/edit pages (the MVC ones under `/Customer` are unchanged),
served by `ReactCustomerController` with models in `Web/Models/ReactCustomer`.

- Pages: `/ReactCustomer`, `/ReactCustomer/Add`, `/ReactCustomer/Edit/{id}`. react-router handles navigation inside the app, and every path in `src/apps/customer/routes.tsx` must also be an action on the controller, so that a reload works.
- JSON endpoints on the same controller: `List`, `Get/{id}`, `Lookups`, `Create`, `Update/{id}` and `Delete/{id}`. Errors are returned as 400/404 with `{ "error": "message" }`.

## Adding a new React page

1. Create `Web/ReactApp/src/apps/<app-name>/main.tsx` (copy `src/apps/customer`).
2. Add a controller action and a view:
   ```cshtml
   @using Web
   @section scripts {
       @ViteReactHelper.RenderScript("src/apps/<app-name>/main.tsx")
   }
   @Html.AntiForgeryToken()
   <div id="<app-name>"></div>
   ```
3. Add the new files to `Web/Web.csproj`, which lists files explicitly.

## Troubleshooting

- **Blank page or errors loading `localhost:5173`:** the dev server is not running.
- **Port 5173 in use:** change it in `vite.config.ts` (`port` and `origin`) and in `ViteDevServerUrl`.
