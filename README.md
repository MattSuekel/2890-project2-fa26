# Project 2: Client Graphic Design Portfolio

A custom web portfolio built for a graphic designer, moving his work off an outdated wix site and into a setup for him.

[Netlify Link](https://cristiangonzalezdesign.netlify.app/)

I'll add some screenshots and links here soon.

### to do:
* add cristians content and have him update it
* removed dummy data as we go
* get screenshots
* wire up contact form to go somewhere

---

## pre build

After chatting with a few graphic designers, I realized something: they either don't want to, aren't comfortable with, or just plain dislike designing for the web. It's funny to me because in my mind (definitly not a graphic designer) I think it would be easy to transfer those skills as the web is basically just a bunch of nested rectangles. He had an old Wix site collecting some of his work, but its outdated and using it was annoying.

I had him send over a Pinterest board of styles he was drawn to. The idea was clear: **bold, colorful(ish), and minimal**. I threw together a layout in Figma based on that direction, and after a bit of feedback i got going.

---

## details

### Astro
I had recently migrated my own photo portfolio over to Astro and really enjoyed the experience and the performance you get out of it as a static generator. 
* Astro's built-in `<Image />` component feels like a cheat code for image optimization.
* I really like working within `.astro` files. Keeping local styles and scripts right alongside the markup while sprinkling in tailwind in a few places

### cms?
by far the hardest part, so many options and ways to do it. (but I really wanted him to be able to make edits easy.)

1. **Git-based CMS:** My first thought, but after some research, I scrapped it because it set up for client was wierd or id need to host something else.
2. **Sanity:** My next idea since I have played with it a bit and it's super easy, but the pricing model isn't truly "free" in the way id like to set it up for him.
3. **Directus:** Naturally, I decided to shoot myself in the foot and use directus. 

*why?* A few months back, I spun up a self-hosted directus instance for fun for westie (still a work in progress, so I haven't made it this far yet). In directus setting up collections, permissions, and isolating user data is pretty straightforward. My "genius" (at that moment) idea was to set up a space for Cristian on my existing instance.

### problems and ai usage

* **GUI vs. schemas:** Setting up the cms made me really miss Sanity. Defining collections and fields  with a typed array of objects was easier. With Directus, doing it programmatically requires writing migration scripts (more complications than i wanted to tacke, especially with the time limit), so i clicked through the GUI. It wasn't terrible, just time consuming and a bit inconveinent.

* **Fetching Data:** Getting the directus setup configured was a bit over my head, so I had an LLM to do the heavy lifting for the connection boilerplate. "lib/cms/, lib/directus.ts, blocks.asto" As well as some scripts for sliding image galleriesThis setup is byond the scope of these pre aas classes and my abilities for right now.

Once that was wired up, actually using the data in Astro was chill. Just fetching it in the frontmatter, passing it through props, and rendering it out like anything else.


---

## running locally

```bash
# dev server
npm run dev

# build
npm run build

# preview build
npm run preview
