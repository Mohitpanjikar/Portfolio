# Mohit Panjikar, portfolio

Live at [mohitpanjikar.pages.dev](https://mohitpanjikar.pages.dev)

My personal site: work experience, projects, skills and teaching. It's laid out like interview questions in a notebook, with parts you can play with.

## What's on it

- A 3D fintech system you can explore: turn the board, click any of its 32 parts, or run one of eight stories such as a UPI payment or a database crash. It’s all simulated in the browser
- Project cards you can try: a small version-control graph and a link-in-bio builder
- A box of technology logos you can pick up and throw
- A quiz on DSA, operating systems, DBMS, networks, frontend and backend: ten random questions from a bank of 96
- A pen for drawing anywhere on the page
- A command menu (`⌘K` or `Ctrl K`), and light and dark mode
- **Plain mode**, a simple text version for anyone in a hurry

It also respects the system's reduced motion setting.

## Built with

| Part | Tools |
| --- | --- |
| Framework | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Tailwind CSS 4, shadcn/ui, Magic UI |
| Animation | Motion, Lenis, Rough Notation, canvas-confetti |
| 3D and physics | three.js with React Three Fiber, Matter.js |

## Run it locally

You need Node.js 20.9 or newer.

```bash
git clone https://github.com/Mohitpanjikar/Portfolio.git
cd Portfolio
npm install
npm run dev
```

Then open <http://localhost:3000>.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Builds the site as static files in `out` |
| `npm run deploy` | Builds the site and publishes it to Cloudflare Pages |
| `npm run lint` | Checks the code with ESLint |

## Where things are

```
app/               Page, layout and global styles (colours are at the top of globals.css)
components/site/   The sections of the site
components/ui/     Shared components from shadcn/ui and Magic UI
lib/explorer/      The 3D fintech system: parts, links, simulations and automatic layout
lib/quiz.ts        The quiz questions, by subject
lib/data.ts        Most of the site's content: jobs, projects, skills and links
public/            Photos and logos
```

To update the content, start with `lib/data.ts`.

## Contact

[LinkedIn](https://linkedin.com/in/mohitpanjikar/) · [YouTube](https://www.youtube.com/@panjikarmohit) · [Topmate](https://topmate.io/mohit_panjikar)

Company and product logos belong to their owners and are used only to identify them.
