# Munich Re × Microsoft · Copilot Workshop

The static workshop site lives in `site\`. No build step is required:

```powershell
python -m http.server 8765 --bind 127.0.0.1 --directory site
```

Preview: <http://127.0.0.1:8765/>. The Excel, PowerPoint and Agent Builder exercises use fictional practice data. Keep the customer's ZIP, original documents and answer keys out of the web directory. The Copilot Studio session is a placeholder for Group 3.

**Publishing:** The source repository already hosts a different workshop. Do not publish this version to that repository's `main` branch. Use a separate, approved hosting destination for the Munich Re `site\` directory. A separate repository can reuse the existing GitHub Pages workflow with GitHub Actions publishing enabled.

The reused animations use [GSAP](https://gsap.com/) under its standard license. Logos and illustrations belong to their respective rights holders.

The shared light palette takes its cues from [Munich Re's homepage](https://www.munichre.com/). The header uses plain text until a logo approved for this workshop is available.

Agent Builder has six steps with quick checks, a progress bar and Done and Skip controls. Progress stays in the current browser. Any one customer case completes the use-case step, and all four unlock the optional challenge.

The Excel and PowerPoint click guides use written steps. Agent Builder also has labeled screenshot slots. Use images of the fictional examples, with no identifiable people, work files or account details. The optional Microsoft Mechanics video loads only on request.

`site/downloads/meeting-action-check.zip` packages `meeting-action-check-SKILL.md` as `SKILL.md` at the archive root. Rebuild the ZIP if you edit the downloadable skill.
