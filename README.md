# HFBNVS Post 16: The Road That Outlasts the Music

## What is in this folder

| File | What it is |
|---|---|
| `post-16-the-road-that-outlasts-the-music.md` | The post as Markdown (renders on GitHub) |
| `post-16-the-road-that-outlasts-the-music.html` | The same post as a ready web page |
| `join/index.html` | The partner sign-up form for businesses, brands, venues, hubs, institutions and creators |
| `images/` | The blueprint and every photo used in the post |

## Upload

1. Put the whole folder contents into your site's repo, keeping the `images` and `join` folders exactly as they are.
2. Commit. Your Render site rebuilds from GitHub automatically.
3. The form will then be at `your-site-address/join/`.

## Before you publish: fill these in

- Search the post for text in `[square brackets]`. There are two: your own story from the ministry and teaching years, and the terms or fees for each level.
- Replace `[sign-up link]` with your reader-base sign-up link.
- In the `.md` file the form link is `join/index.html`. On your live site, change it to the full address of the form page.

## Make the form deliver to your inbox

The form works straight away, but in "email app" mode: when someone submits, their email app opens with everything filled in, addressed to hfbnvs@gmail.com.

For submissions that arrive directly, with no email app needed:

1. Create a free form at https://formspree.io (or a similar form service) and copy its endpoint address.
2. Open `join/index.html` and paste the address between the quotes in `var FORM_ENDPOINT = "";`.
3. Commit. Every submission now goes to your inbox.

## Why it is a sign-up form and not a sign-in form

GitHub and static sites cannot log visitors in, because there is no database behind them. A sign-up form is the right tool here. Please do not collect submissions through GitHub Issues: they are public, and businesses would be posting their phone numbers and emails for everyone to read.

## The photo with the children

`images/worship-with-family.jpg` shows children. It is not used in the post. A commented-out line at the bottom of the `.md` file shows how to add it if you decide to.
