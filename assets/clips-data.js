window.ADV = window.ADV || {};
ADV.clips = {
  "od-workbook": {
    "title": "Upload the workbook to OneDrive and open it",
    "trail": "xls",
    "step": 0,
    "task": null,
    "steps": [
      {
        "caption": "OneDrive in the browser: <b>+ Create or upload</b> → <b>Files upload</b>"
      },
      {
        "caption": "Choose <b>kpi-workbook.xlsx</b> from your Downloads folder"
      },
      {
        "caption": "Select the file: it opens in Excel for the web"
      },
      {
        "caption": "Excel for the web, in your browser. Start on <b>Start_Here</b>."
      }
    ]
  },
  "od-pptdeck": {
    "title": "Upload the deck to OneDrive and open it",
    "trail": "ppt",
    "step": 0,
    "task": null,
    "steps": [
      {
        "caption": "OneDrive in the browser: <b>+ Create or upload</b> → <b>Files upload</b>"
      },
      {
        "caption": "Choose <b>board-pack-ready.pptx</b> from your Downloads folder"
      },
      {
        "caption": "Select the file: it opens in PowerPoint for the web"
      },
      {
        "caption": "PowerPoint for the web, in your browser. Select <b>Copilot</b> on the Home tab."
      }
    ]
  },
  "ppt-copilot-attach": {
    "title": "Attach a file in Copilot and build a deck from it",
    "trail": "ppt",
    "step": 99,
    "task": null,
    "steps": [
      {
        "caption": "Select <b>Copilot</b> at the top right"
      },
      {
        "caption": "Select <b>+</b> to add a file"
      },
      {
        "caption": "Choose <b>Add content</b>"
      },
      {
        "caption": "Search for the memo by name"
      },
      {
        "caption": "Select <b>board-memo</b>"
      },
      {
        "caption": "Type your prompt after the file name"
      },
      {
        "caption": "Select <b>Send</b>"
      },
      {
        "caption": "Copilot asks about the look: pick one, then <b>Confirm</b>"
      },
      {
        "caption": "A few minutes later: your board deck is ready"
      }
    ]
  },
  "ppt-interactive": {
    "title": "Find Interactive Slide on the Home tab",
    "trail": "ppt",
    "step": 2,
    "task": "C",
    "steps": [
      {
        "caption": "Select the <b>Home</b> tab"
      },
      {
        "caption": "Select <b>Interactive Slide</b>, this icon"
      },
      {
        "caption": "Pick a category, for example <b>Dashboard</b> or <b>Timeline</b>"
      },
      {
        "caption": "Or choose <b>Custom</b> and describe your own"
      }
    ]
  },
  "ppt-slideshow-current": {
    "title": "Start the slide show from the current slide",
    "trail": "ppt",
    "step": 3,
    "task": "B",
    "steps": [
      {
        "caption": "Select the slide you want to start from"
      },
      {
        "caption": "Select the <b>Slide Show</b> tab"
      },
      {
        "caption": "Select <b>From Current Slide</b>"
      },
      {
        "caption": "Press <b>Esc</b> to go back to editing"
      }
    ]
  },
  "ppt-notes": {
    "title": "Open the speaker notes",
    "trail": "ppt",
    "step": 1,
    "task": "B",
    "steps": [
      {
        "caption": "Select <b>Notes</b> at the bottom of the window"
      },
      {
        "caption": "Your speaker notes open below the slide"
      },
      {
        "caption": "Select <b>Notes</b> again to hide them"
      }
    ]
  },
  "xl-copilot": {
    "title": "Open Copilot and send your first prompt",
    "trail": "xls",
    "step": 1,
    "task": "A",
    "steps": [
      {
        "caption": "Select <b>All Sheets</b> beside the sheet tabs"
      },
      {
        "caption": "Choose <b>Register</b>"
      },
      {
        "caption": "Open <b>Copilot</b> with the button at the bottom right"
      },
      {
        "caption": "Check that <b>Auto</b> is selected at the top"
      },
      {
        "caption": "Check <b>Allow editing</b> above the prompt box"
      },
      {
        "caption": "Click the chat box and type your question"
      },
      {
        "caption": "Press <b>Enter</b> to send"
      },
      {
        "caption": "Moments later, Copilot explains the sheet"
      }
    ]
  },
  "xl-done-undo": {
    "title": "Review an edit, then keep it with Done",
    "trail": "xls",
    "step": 1,
    "task": "B",
    "steps": [
      {
        "caption": "Click the chat box and paste the clean-up prompt"
      },
      {
        "caption": "Press <b>Enter</b> to send"
      },
      {
        "caption": "About a minute later: the Currency column is clean"
      },
      {
        "caption": "Not happy? <b>Undo</b> puts everything back"
      },
      {
        "caption": "Happy with it? Select <b>Done</b> to keep the changes"
      }
    ]
  },
  "xl-namebox": {
    "title": "Jump to cell H5 and read its formula",
    "trail": "xls",
    "step": 2,
    "task": "C",
    "steps": [
      {
        "caption": "Select <b>All Sheets</b> beside the sheet tabs"
      },
      {
        "caption": "Choose <b>Summary</b>"
      },
      {
        "caption": "Click the <b>Name Box</b>, left of the formula bar"
      },
      {
        "caption": "Type <b>H5</b> and press <b>Enter</b>"
      },
      {
        "caption": "The <b>formula bar</b> shows the formula in H5"
      },
      {
        "caption": "Select the <b>arrow</b> to expand the formula bar"
      }
    ]
  },
  "xl-skill-picker": {
    "title": "Pick a built-in skill with @",
    "trail": "xls",
    "step": 4,
    "task": "B",
    "steps": [
      {
        "caption": "Click the chat box in the <b>Copilot</b> pane"
      },
      {
        "caption": "Type <b>@</b> to see the skills, then pick one"
      },
      {
        "caption": "Type <b>inter</b> to filter the list"
      },
      {
        "caption": "Select <b>interactive-canvas</b>"
      },
      {
        "caption": "The skill is added: type your instruction after it"
      }
    ]
  }
};
