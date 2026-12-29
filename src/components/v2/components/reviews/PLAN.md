# Reviews frontend integration

Bring the [recommendation form](https://github.com/RafaS92/recommendation-app) into the portfolio at `/reviews`. The first milestone is a working local preview. A contributor will receive access to the deployed form through a single-use invitation once the hosted API is ready.

## 1. Mount the developer preview

Register an exact React Router v5 route in `src/App.js`. Guard both the route and its page import with the build-time condition `process.env.NODE_ENV === 'development'`. Run the preview with `HOST=127.0.0.1 npm start` and open `/reviews` on the local server. Binding to loopback keeps other devices from reaching this preview.

In the production build, redirect visits to `/reviews` and its subpaths to `/`. Scope this fallback to the reviews namespace. A static host may still serve the portfolio HTML for a direct request, but the deployed app must never mount the preview. Omit reviews from the navbar, chatbot suggestions, and other public entry points.

## 2. Use the portfolio navbar and language controls

Render the existing portfolio `Navbar` in the reviews page with its own `AppContextProvider`, `I18nProvider`, and locale state. Use its EN/ES selector for the form labels, validation, avatar notices, and confirmation. Changing language or theme must preserve in-progress input. The source app's `InvitationHeader` and its separate language preference can be omitted.

The navbar currently scrolls to elements such as `hero` and `Projects-v2` in the current document. Preserve that behavior on the home page. From reviews, route to the home page with the requested section and scroll after that section mounts. Keep the same desktop and mobile controls, appearance, and menu items.

## 3. Port the form as one feature

Keep the page, form, validation hook, avatar picker, EN/ES copy, portraits, submission adapter, styles, and feature tests in this folder beside `chat/`. Reuse the portfolio's existing illustration where it matches the source. Port the React 19 + TypeScript components to the portfolio's React 17 JSX conventions and use its existing Create React App entry point.

Preserve the source form's required display name, relationship, one-word description, and recommendation. Keep title, project or company, and avatar optional. Carry over keyboard interaction, inline errors, duplicate-submit prevention, retry handling, and focus on the confirmation heading. Scope the source stylesheet under the reviews content wrapper, especially its root variables and global heading, fieldset, and input rules. Use the portfolio theme for both color modes.

## 4. Exercise submissions locally

Reuse the demo save behavior behind a reviews-local adapter. Validate before writing a browser-only pending entry with the source payload fields. Show a localized confirmation that identifies a local save and allow retry if storage fails. Support a selected gallery portrait ID or an empty avatar.

The source photo picker resizes the upload locally, then posts it to `/api/avatar` for generation. Enable that action when a compatible service is configured. In the frontend-only preview, explain its availability beside the picker and keep the gallery usable. Preserve the generated-thumbnail payload shape for the hosted integration.

## 5. Verify the boundary before merging

- Open and refresh `/reviews` locally. Complete the form in English and Spanish, switch languages mid-draft, exercise required-field errors, and submit with and without a portrait. Verify one pending browser entry per successful submission.
- Check desktop and mobile layouts in both themes. Follow the navbar logo and section buttons back to their intended destinations. Confirm the existing home and AI routes still render.
- Run the portfolio tests and `npm run build`. Serve the production build with SPA fallback and visit `/reviews`, `/reviews/`, and a guessed invitation URL in a fresh browser. Confirm the form never appears, including after refresh, and that the build excludes the demo submission code.

## Hosted handoff

Later, reserve `/reviews/invite/:token` for issued URLs. The browser should render the form only after the API confirms the invitation is available. Opening or refreshing a link leaves it usable. Submission must validate again on the server and atomically create one pending recommendation and consume its invitation in DynamoDB. Retain the source client's idempotency key across retries. Handle missing, used, and temporarily unavailable invitations separately.

Direct database approval, serving generated avatars only for approved entries, and the paginated newest-first `GET /api/v1/recommendations` feed belong to the hosted phase. The browser will call the API through API Gateway and Lambda. Database access and AWS credentials stay on the server.
