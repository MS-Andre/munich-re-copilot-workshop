# Munich Re × Microsoft · Copilot Workshop

The static workshop site lives in `site\`. No build step is required:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory site
```

Preview: <http://127.0.0.1:8765/>. The exercises use fictional practice data. Keep the customer's original documents and facilitator answer keys out of the web directory. The three paths are Copilot Skills, Agent Builder, and Cowork and Studio.

**Publishing:** This repository is the approved hosting destination for the Munich Re workshop. Source changes live on `main`. GitHub Pages publishes the contents of `site/` from the root of the `gh-pages` branch at <https://ms-andre.github.io/munich-re-copilot-workshop/>. After committing source changes, deploy the matching `site/` tree to `gh-pages`; pushing `main` alone does not update the website. Keep the `.nojekyll` file in the published tree.

The reused animations use [GSAP](https://gsap.com/) under its standard license. Logos and illustrations belong to their respective rights holders.

The shared light palette takes its cues from [Munich Re's homepage](https://www.munichre.com/). The header uses the supplied Munich Re and Microsoft logos.

The start page uses local, cropped 192 × 192 WebP portraits from `site/assets/img/facilitators/`, linked to the facilitators' LinkedIn profiles, with their organisation shown below their name. Johannes Huber is shown with initials until a portrait is available. The uploaded originals remain in `site/assets/img/`; LinkedIn is not contacted to load the images.

The start page shows the proposed Offsite agenda and planned rooms. Keep these aligned with `ADV.rooms` in `site/assets/content.js`; the facilitator confirms any changes on the day.

Agent Builder has two introductory steps and four practice cases you can do in any order. The first case you open starts in Guided mode; the others start in Compact mode. The in-trail agent selection shows which cases you completed and links to the optional two-agent exercise. The homepage dashboard remembers the last visited location for Excel, PowerPoint, Agent Builder and Cowork and Studio separately, with an independent reset for each. Progress stays in the current browser on the same device.

The facilitator-led Management Control Tower exercise uses Cowork to analyse fictional meeting notes, propose tasks, obtain approval and track progress; it ends with a Copilot Studio outlook. The four downloadable text files preserve the supplied fictional test data without publishing the facilitator answer key. A dedicated Planner test plan and explicit leader approval are required before any writes.

The Executive Briefing and People Development instructions use the current runtime date. Their dated practice files and answer keys use an explicit fictional test context, pasted before each test in a fresh Preview chat. All four cases include after-hackathon guidance. The Interview Agent guidance requires the relevant approvals and removal of personal data before using real CVs, and prohibits evaluating, ranking or recommending candidates.

`site/escape.html` is an optional, self-paced learning game across Copilot Chat, Excel, Pages, Notebooks, Create and PowerPoint. The homepage footer hides its entrance under “Signal 06”. The signal receiver doubles as a room map and reveals one fragment per cleared room. The game has hints, alternative routes, a local learning passport and no countdown. Progress is stored separately from workshop progress in the same browser on the same device. The game cannot inspect Microsoft accounts or verify external app use; work checks and the passport are explicitly self-reported. All game sources are fictional, and no sending or sharing is required. Feature availability varies by tenant and licence.

The escape room uses plain browser modules with no API keys or new runtime dependencies. Rebuild its table-based Excel workbook and downloadable ZIP with `python scripts/build_escape_kit.py` after editing files in `site/downloads/escape-room/`. Run its focused checks with Node 22+ using `node --test tests/escape-room.test.mjs`. The source files, generated workbook and ZIP are published together.

The Excel and PowerPoint click guides use written steps. Agent Builder also has labeled screenshot slots. Use images of the fictional examples, with no identifiable people, work files or account details. The optional Microsoft Mechanics video loads only on request.

`site/downloads/meeting-action-check.zip` packages `meeting-action-check-SKILL.md` as `SKILL.md` at the archive root. Rebuild the ZIP if you edit the downloadable skill.
