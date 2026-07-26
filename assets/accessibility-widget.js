class AccessibilityWidget extends HTMLElement {
  connectedCallback() {
    this.render();
    this.loadSettings();
    this.bindEvents();
  }

  render() {
    this.innerHTML = `
      <div class="a11y-widget">
        <button
          class="a11y-toggle"
          type="button"
          aria-expanded="false"
          aria-controls="a11yPanel"
        >
          Accessibility
        </button>

        <div class="a11y-panel" id="a11yPanel" hidden>
          <h2>Accessibility</h2>

          <div class="a11y-group">
            <label for="bgColor">Background</label>
            <select id="bgColor">
              <option value="default">Default</option>
              <option value="#ffffff">White</option>
              <option value="#f8faff">Soft Blue</option>
              <option value="#111827">Dark</option>
            </select>
          </div>

          <div class="a11y-group">
            <label for="textColor">Text</label>
            <select id="textColor">
              <option value="default">Default</option>
              <option value="#1f2937">Charcoal</option>
              <option value="#000000">Black</option>
              <option value="#ffffff">White</option>
            </select>
          </div>

          <div class="a11y-group">
            <label for="fontSize">Font Size</label>
            <input id="fontSize" type="range" min="0.9" max="1.3" step="0.05" value="1" />
          </div>

          <div class="a11y-group">
            <label for="lineHeight">Line Height</label>
            <input id="lineHeight" type="range" min="1.2" max="2" step="0.05" value="1.5" />
          </div>

          <div class="a11y-actions">
            <button type="button" id="resetA11y">Reset</button>
          </div>
        </div>
      </div>
    `;

    const style = document.createElement("style");
    style.textContent = `
      .a11y-widget {
        position: fixed;
        right: 1rem;
        bottom: 1rem;
        z-index: 9999;
        font-family: inherit;
      }

      .a11y-toggle {
        border: none;
        border-radius: 999px;
        padding: 0.8rem 1rem;
        background: #0d6efd;
        color: #fff;
        box-shadow: 0 0.5rem 1.5rem rgba(0,0,0,0.2);
        cursor: pointer;
      }

      .a11y-panel {
        width: min(280px, calc(100vw - 2rem));
        margin-top: 0.75rem;
        padding: 1rem;
        border-radius: 1rem;
        background: #fff;
        color: #1f2937;
        box-shadow: 0 0.75rem 2rem rgba(0,0,0,0.18);
        border: 1px solid rgba(0,0,0,0.08);
      }

      .a11y-panel h2 {
        font-size: 1rem;
        margin: 0 0 0.75rem;
      }

      .a11y-group {
        margin-bottom: 0.75rem;
      }

      .a11y-group label {
        display: block;
        margin-bottom: 0.35rem;
        font-size: 0.9rem;
        font-weight: 600;
      }

      .a11y-group select,
      .a11y-group input[type="range"] {
        width: 100%;
      }

      .a11y-actions {
        display: flex;
        justify-content: flex-end;
        margin-top: 0.75rem;
      }

      .a11y-actions button {
        border: none;
        border-radius: 999px;
        padding: 0.55rem 0.9rem;
        background: #e5e7eb;
        cursor: pointer;
      }
    `;
    this.appendChild(style);
  }

  bindEvents() {
    const toggle = this.querySelector(".a11y-toggle");
    const panel = this.querySelector(".a11y-panel");
    const bgColor = this.querySelector("#bgColor");
    const textColor = this.querySelector("#textColor");
    const fontSize = this.querySelector("#fontSize");
    const lineHeight = this.querySelector("#lineHeight");
    const resetBtn = this.querySelector("#resetA11y");

    toggle.addEventListener("click", () => {
      const isOpen = !panel.hasAttribute("hidden");
      if (isOpen) {
        panel.setAttribute("hidden", "");
        toggle.setAttribute("aria-expanded", "false");
      } else {
        panel.removeAttribute("hidden");
        toggle.setAttribute("aria-expanded", "true");
      }
    });

    bgColor.addEventListener("change", () => this.applySettings());
    textColor.addEventListener("change", () => this.applySettings());
    fontSize.addEventListener("input", () => this.applySettings());
    lineHeight.addEventListener("input", () => this.applySettings());

    resetBtn.addEventListener("click", () => {
      localStorage.removeItem("studyPlannerA11y");
      this.resetSettings();
    });
  }

  getSettings() {
    return JSON.parse(localStorage.getItem("studyPlannerA11y")) || {
      bgColor: "default",
      textColor: "default",
      fontSize: 1,
      lineHeight: 1.5
    };
  }

  saveSettings(settings) {
    localStorage.setItem("studyPlannerA11y", JSON.stringify(settings));
  }

  applySettings() {
    const settings = {
      bgColor: this.querySelector("#bgColor").value,
      textColor: this.querySelector("#textColor").value,
      fontSize: Number(this.querySelector("#fontSize").value),
      lineHeight: Number(this.querySelector("#lineHeight").value)
    };

    document.documentElement.style.setProperty(
      "--page-bg",
      settings.bgColor === "default" ? "" : settings.bgColor
    );
    document.documentElement.style.setProperty(
      "--page-text",
      settings.textColor === "default" ? "" : settings.textColor
    );
    document.documentElement.style.setProperty("--base-font-size", `${settings.fontSize}rem`);
    document.documentElement.style.setProperty("--base-line-height", settings.lineHeight);

    this.saveSettings(settings);
  }

  loadSettings() {
    const settings = this.getSettings();

    this.querySelector("#bgColor").value = settings.bgColor;
    this.querySelector("#textColor").value = settings.textColor;
    this.querySelector("#fontSize").value = settings.fontSize;
    this.querySelector("#lineHeight").value = settings.lineHeight;

    this.applySettings();
  }

  resetSettings() {
    this.querySelector("#bgColor").value = "default";
    this.querySelector("#textColor").value = "default";
    this.querySelector("#fontSize").value = 1;
    this.querySelector("#lineHeight").value = 1.5;

    document.documentElement.style.removeProperty("--page-bg");
    document.documentElement.style.removeProperty("--page-text");
    document.documentElement.style.removeProperty("--base-font-size");
    document.documentElement.style.removeProperty("--base-line-height");

    this.saveSettings({
      bgColor: "default",
      textColor: "default",
      fontSize: 1,
      lineHeight: 1.5
    });
  }
}

customElements.define("accessibility-widget", AccessibilityWidget);