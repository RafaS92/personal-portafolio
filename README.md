This project was bootstrapped with [Create React App](https://github.com/facebook/create-react-app).

## Local reviews photo uploads

Run `npm run reviews:server` (Node 22.13+) alongside `npm start` and open
`http://127.0.0.1:3000/reviews`. The independent reviews server listens on
`127.0.0.1:3002` and reads `OPENAI_API_KEY` and `IMAGE_MODEL` from the local
`.env`. Only this service needs to be running alongside the frontend for
photo generation.

## AWS review submissions

The standalone reviews server uses the AWS `Reviews` table in `us-east-1`
with a String partition key named `reviewId`. For local development, set
`AWS_PROFILE=reviews-local-dev` and `AWS_REGION=us-east-1` in `.env`. Sign
in with the IAM user and start the server:

```sh
aws login --profile reviews-local-dev --region us-east-1
npm run reviews:server
```

Submit from `/reviews`, copy the `reviewId` from the Network response for
`POST /api/submissions`, and look up that key in the DynamoDB console under **Reviews → Explore table items**.

Submit saves the original, then calls OpenAI using the server-side
`TRANSLATION_MODEL` (default `gpt-4.1-mini`). The receipt includes
`translationStatus`. Inspect the record for `original`, `sourceLanguage`,
`content.en`, and `content.es`. Approval stays pending. If translation fails,
the submission is still accepted. Retry using the same review ID:

```sh
node --env-file=.env reviews-server/retry-translation.mjs <reviewId>
```

## Issue a review invitation

From the repository root, run `npm run --silent reviews:invite` with your
AWS profile signed in. Each run creates one unused invitation in the
`Reviews` table and prints its private link after the write succeeds.
The link uses `INVITE_BASE_URL` from the environment or defaults to
`http://127.0.0.1:3000`. The web servers can be stopped while issuing a link.

In **Reviews → Explore table items**, invitation records have
`type = invitation`, `status = unused`, and a `reviewId` beginning with
`INVITE#` followed by the SHA-256 hash of the token. Keep the printed link
if you need it later. Open the link with the development frontend and reviews server running. Opening
or refreshing checks availability. A valid submission creates a pending review
and marks the invitation used in one DynamoDB transaction. The invitation's
`submittedReviewId` identifies the resulting review. Public routing remains
disabled until the reviews service is deployed.

## Moving the reviews server

Copy `reviews-server/` into the backend project and install its dependencies
with `npm install` in that directory. Supply its AWS and OpenAI settings through
the backend environment or its own private `.env`. Run `npm start` there.
Set `REVIEWS_ALLOWED_ORIGINS` to the portfolio origin (comma-separated for
multiple origins), and `INVITE_BASE_URL` to the portfolio URL so links open
the form. Configure `REVIEWS_HOST` and `REVIEWS_PORT` for the hosting environment.

Set `REACT_APP_REVIEWS_API_URL` in the portfolio to the backend URL including
`/api`, then restart or rebuild the frontend. The form and invitation routes
belong to the portfolio. The current routes are development-only.
Keep the client and server copies of `recommendationRules.json` aligned when
changing the submission contract.

## Available Scripts

In the project directory, you can run:

### `yarn start`

Runs the app in the development mode.<br />
Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

The page will reload if you make edits.<br />
You will also see any lint errors in the console.

### `yarn test`

Launches the test runner in the interactive watch mode.<br />
See the section about [running tests](https://facebook.github.io/create-react-app/docs/running-tests) for more information.

### `yarn build`

Builds the app for production to the `build` folder.<br />
It correctly bundles React in production mode and optimizes the build for the best performance.

The build is minified and the filenames include the hashes.<br />
Your app is ready to be deployed!

See the section about [deployment](https://facebook.github.io/create-react-app/docs/deployment) for more information.

### `yarn eject`

**Note: this is a one-way operation. Once you `eject`, you can’t go back!**

If you aren’t satisfied with the build tool and configuration choices, you can `eject` at any time. This command will remove the single build dependency from your project.

Instead, it will copy all the configuration files and the transitive dependencies (webpack, Babel, ESLint, etc) right into your project so you have full control over them. All of the commands except `eject` will still work, but they will point to the copied scripts so you can tweak them. At this point you’re on your own.

You don’t have to ever use `eject`. The curated feature set is suitable for small and middle deployments, and you shouldn’t feel obligated to use this feature. However we understand that this tool wouldn’t be useful if you couldn’t customize it when you are ready for it.

## Learn More

You can learn more in the [Create React App documentation](https://facebook.github.io/create-react-app/docs/getting-started).

To learn React, check out the [React documentation](https://reactjs.org/).

### Code Splitting

This section has moved here: https://facebook.github.io/create-react-app/docs/code-splitting

### Analyzing the Bundle Size

This section has moved here: https://facebook.github.io/create-react-app/docs/analyzing-the-bundle-size

### Making a Progressive Web App

This section has moved here: https://facebook.github.io/create-react-app/docs/making-a-progressive-web-app

### Advanced Configuration

This section has moved here: https://facebook.github.io/create-react-app/docs/advanced-configuration

### Deployment

This section has moved here: https://facebook.github.io/create-react-app/docs/deployment

### `yarn build` fails to minify

This section has moved here: https://facebook.github.io/create-react-app/docs/troubleshooting#npm-run-build-fails-to-minify
