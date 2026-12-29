# Marks blackboard

Double-click index.html to see the site on your laptop. The shared poll only works after it is on Vercel.

## 1. Deploy on Vercel

1. Go to vercel.com/new and sign in with GitHub.
2. Import ELMarks1sem. Leave the framework as "Other" and change nothing else.
3. Click Deploy. Your link appears when it finishes.

## 2. Switch on the poll

1. In the Vercel project, open Storage and add Upstash Redis. Pick the free plan.
2. Connect it to this project. Vercel fills in KV_REST_API_URL and KV_REST_API_TOKEN by itself.
3. Open Deployments and redeploy the latest one, so it picks up the storage.
4. Open your link and vote. The line "The shared poll is not switched on yet" should be gone.

## Good to know

- The poll keeps one vote per browser, so somebody could vote again from another device.
- To clear the votes, delete the key team-poll-2026-27 in the Upstash data browser.
- The page asks search engines not to list it. To change that, remove the "robots" line in index.html.
- Font: Kalam by Indian Type Foundry, open licence, in the assets folder.
- Branch counts under 5 are left out of data.js on purpose. Do not add the original marks sheet to this repo.
