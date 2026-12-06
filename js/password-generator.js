class PasswordGenerator extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._initTemplate();
    this._initElements();
    this._initEventListeners();
    this._initDrag();
    this._initClickOutside();
  }

  _initTemplate() {
    this.shadowRoot.innerHTML = `
      <style>
        :host {
          /* 主题变量（浅色为默认值） */
          --primary-color: #2196F3;
          --title-color: #2196F3;
          --background: rgba(255, 255, 255, 0.65);
          --text-primary: #000;
          --text-muted: #666;
          --output-bg: #f8f9fa;
          --output-border: #ddd;
          --item-bg: rgba(255, 255, 255, 0.5);
          --item-bg-hover: rgba(255, 255, 255, 0.7);
          --item-border: rgba(0, 0, 0, 0.1);
          --slider-bg: #ccc;
          --close-color: #666;
          --close-hover-color: #c0392b;
          --close-hover-bg: rgba(0, 0, 0, 0);
          --close-active-bg: rgba(0, 0, 0, 0.25);
          --container-shadow: 0 0 0 1px rgba(255, 255, 255, .3) inset,
                              0 1px 16px rgba(0, 0, 0, 0.6);
          --border-radius: 12px;

          color-scheme: light dark;
          display: block;
          font-family: system-ui;
          position: fixed;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          z-index: 1000;
          width: 90%;
          max-width: 500px;
          min-width: 300px;
          border-radius: var(--border-radius);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
        }

        /* 深色模式覆盖 */
        @media (prefers-color-scheme: dark) {
          :host {
            --title-color: #64B5F6;
            --background: rgba(28, 30, 34, 0.85);
            --text-primary: #e8eaed;
            --text-muted: #9aa0a6;
            --output-bg: #24262a;
            --output-border: #3c4043;
            --item-bg: rgba(255, 255, 255, 0.05);
            --item-bg-hover: rgba(255, 255, 255, 0.1);
            --item-border: rgba(255, 255, 255, 0.12);
            --slider-bg: #5f6368;
            --close-color: #9aa0a6;
            --close-hover-color: #ff6b6b;
            --close-hover-bg: rgba(255, 255, 255, 0);
            --close-active-bg: rgba(255, 255, 255, 0.15);
            --container-shadow: 0 0 0 1px rgba(255, 255, 255, 0.08) inset,
                                0 1px 16px rgba(0, 0, 0, 0.8);
          }
        }

        .container {
          padding: 25px;
          background: var(--background);
          border-radius: var(--border-radius);
          box-shadow: var(--container-shadow);
          user-select: none;
        }

        .header {
          cursor: move;
          font-size: 20px;
          padding: 0 0 15px 0;
          font-weight: bold;
          color: var(--title-color);
          text-align: center;
          position: relative;
        }

        .close-btn {
          position: absolute;
          right: 0;
          top: 0;
          background: none;
          border: none;
          font-size: 24px;
          cursor: pointer;
          color: var(--close-color);
          padding: 0 8px;
          line-height: 1;
        }

        .close-btn:active { background: var(--close-active-bg); }
        .close-btn:hover { background: var(--close-hover-bg); color: var(--close-hover-color); }

        .result-area {
          position: relative;
          margin-bottom: 20px;
        }

        #password-output {
          width: 100%;
          box-sizing: border-box;
          padding: 16px 12px;
          height: 60px;
          border: 2px solid var(--output-border);
          border-radius: 8px;
          font-size: 16px;
          background: var(--output-bg);
          cursor: pointer;
          transition: all 0.3s;
          text-align: center;
          display: flex;
          align-items: center;
          justify-content: center;
          word-break: break-all;
          overflow: auto;
          color: var(--text-muted);
        }

        /* 生成密码后切换为高对比文字 */
        #password-output.has-value {
          color: var(--text-primary);
        }

        .hint {
          position: absolute;
          font-size: 12px;
          color: var(--text-muted);
          pointer-events: none;
          display: none;
        }

        .click-hint {
          right: 8px;
          bottom: 8px;
        }

        .copied-hint {
          left: 8px;
          bottom: 8px;
        }

        .options {
          display: grid;
          gap: 12px;
          margin-bottom: 20px;
        }

        .option-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 12px 15px;
          background: var(--item-bg);
          backdrop-filter: blur(5px);
          border-radius: 8px;
          border: 1px solid var(--item-border);
          transition: all 0.3s;
          color: var(--text-primary);
        }

        .option-item:hover {
          background: var(--item-bg-hover);
        }

        .length-control {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 15px;
          padding: 12px 15px;
          background: var(--item-bg);
          backdrop-filter: blur(5px);
          border-radius: 8px;
          border: 1px solid var(--item-border);
          color: var(--text-primary);
        }

        input[type="range"] {
          flex-grow: 1;
          accent-color: var(--primary-color);
        }

        .generate-btn {
          width: 100%;
          padding: 12px;
          background: var(--primary-color);
          color: white;
          border: none;
          border-radius: 8px;
          cursor: pointer;
          transition: transform 0.1s;
          font-size: 16px;
          margin-top: 10px;
        }

        .switch {
          position: relative;
          display: inline-block;
          width: 50px;
          height: 24px;
        }

        .switch input {
          opacity: 0;
          width: 0;
          height: 0;
        }

        .slider {
          position: absolute;
          cursor: pointer;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background-color: var(--slider-bg);
          transition: .4s;
          border-radius: 24px;
        }

        .slider:before {
          position: absolute;
          content: "";
          height: 16px;
          width: 16px;
          left: 4px;
          bottom: 4px;
          background-color: white;
          transition: .4s;
          border-radius: 50%;
        }

        input:checked + .slider {
          background-color: var(--primary-color);
        }

        input:checked + .slider:before {
          transform: translateX(26px);
        }

        @media (max-width: 480px) {
          :host {
            width: 85%;
          }

          .container {
            padding: 15px;
          }

          #password-output {
            height: 65px;
            font-size: 14px;
          }

          .options {
            gap: 10px;
          }

          .length-control {
            flex-wrap: wrap;
          }

          .generate-btn {
            padding: 10px;
          }

          .option-item {
            padding: 10px 12px;
          }
        }
      </style>

      <div class="container">
        <div class="header">
            密码生成器
            <button class="close-btn" aria-label="关闭">✕</button>
        </div>

        <div class="result-area">
          <div id="password-output">请点击生成密码按钮</div>
          <div class="hint click-hint">点击密码就可复制</div>
          <div class="hint copied-hint">已复制</div>
        </div>

        <div class="options">
          <div class="length-control">
            <label>长度:</label>
            <input type="range" id="length" min="8" max="32" value="16">
            <span id="length-value">16</span>
          </div>
          <div class="option-item">
            <label for="uppercase">包含大写</label>
            <label class="switch">
              <input type="checkbox" id="uppercase" checked>
              <span class="slider"></span>
            </label>
          </div>
          <div class="option-item">
            <label for="lowercase">包含小写</label>
            <label class="switch">
              <input type="checkbox" id="lowercase" checked>
              <span class="slider"></span>
            </label>
          </div>
          <div class="option-item">
            <label for="numbers">包含数字</label>
            <label class="switch">
              <input type="checkbox" id="numbers" checked>
              <span class="slider"></span>
            </label>
          </div>
          <div class="option-item">
            <label for="symbols">包含符号</label>
            <label class="switch">
              <input type="checkbox" id="symbols">
              <span class="slider"></span>
            </label>
          </div>
        </div>

        <button class="generate-btn">生成密码</button>
      </div>
    `;
  }

  _initElements() {
    this.$output = this.shadowRoot.getElementById('password-output');
    this.$generateBtn = this.shadowRoot.querySelector('.generate-btn');
    this.$length = this.shadowRoot.getElementById('length');
    this.$lengthValue = this.shadowRoot.getElementById('length-value');
    this.$clickHint = this.shadowRoot.querySelector('.click-hint');
    this.$copiedHint = this.shadowRoot.querySelector('.copied-hint');
    this.$uppercase = this.shadowRoot.getElementById('uppercase');
    this.$lowercase = this.shadowRoot.getElementById('lowercase');
    this.$numbers = this.shadowRoot.getElementById('numbers');
    this.$symbols = this.shadowRoot.getElementById('symbols');
    this.$closeBtn = this.shadowRoot.querySelector('.close-btn');
  }

  _initEventListeners() {
    this.$generateBtn.addEventListener('click', () => this.generate());
    this.$length.addEventListener('input', () => {
      this.$lengthValue.textContent = this.$length.value;
    });
    this.$output.addEventListener('click', () => this.copyToClipboard());
    this.$closeBtn.addEventListener('click', () => this.remove());
    this.$closeBtn.addEventListener('touchstart', (e) => e.stopPropagation());
  }

  _initDrag() {
    const header = this.shadowRoot.querySelector('.header');

    let isDragging = false;
    let startX = 0, startY = 0;
    let initialLeft = 0, initialTop = 0;
    let initialRect;

    const startDrag = (e) => {
      e.preventDefault();
      isDragging = true;
      const clientX = e.clientX ?? e.touches[0].clientX;
      const clientY = e.clientY ?? e.touches[0].clientY;
      startX = clientX;
      startY = clientY;
      initialRect = this.getBoundingClientRect();
      initialLeft = initialRect.left;
      initialTop = initialRect.top;
      document.addEventListener('mousemove', drag);
      document.addEventListener('touchmove', drag, { passive: false });
      document.addEventListener('mouseup', stopDrag);
      document.addEventListener('touchend', stopDrag);
    };

    const drag = (e) => {
      if (!isDragging) return;
      e.preventDefault();
      const clientX = e.clientX ?? e.touches[0].clientX;
      const clientY = e.clientY ?? e.touches[0].clientY;
      const dx = clientX - startX;
      const dy = clientY - startY;
      let newLeft = initialLeft + dx;
      let newTop = initialTop + dy;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const width = this.offsetWidth;
      const height = this.offsetHeight;

      newLeft = Math.max(0, Math.min(newLeft, viewportWidth - width));
      newTop = Math.max(0, Math.min(newTop, viewportHeight - height));

      this.style.left = newLeft + 'px';
      this.style.top = newTop + 'px';
      this.style.transform = 'none';
    };

    const stopDrag = () => {
      isDragging = false;
      document.removeEventListener('mousemove', drag);
      document.removeEventListener('touchmove', drag);
      document.removeEventListener('mouseup', stopDrag);
      document.removeEventListener('touchend', stopDrag);
    };

    header.addEventListener('mousedown', startDrag);
    header.addEventListener('touchstart', startDrag, { passive: false });
  }

  _initClickOutside() {
    this._outsideClickHandler = (e) => {
      if (!this.contains(e.target) && !e.composedPath().includes(this)) {
        this.remove();
      }
    };

    setTimeout(() => {
      document.addEventListener('click', this._outsideClickHandler);
    }, 100);
  }

  disconnectedCallback() {
    document.removeEventListener('click', this._outsideClickHandler);
  }

  generate() {
    const config = {
      length: parseInt(this.$length.value),
      uppercase: this.$uppercase.checked,
      lowercase: this.$lowercase.checked,
      numbers: this.$numbers.checked,
      symbols: this.$symbols.checked
    };

    const password = this._generatePassword(config);
    this.$output.textContent = password;

    if (!password.startsWith('请至少选择一种字符类型')) {
      this.$output.classList.add('has-value');   // 主题自适应的高对比文字
      this.$clickHint.style.display = 'block';
    } else {
      this.$output.classList.remove('has-value'); // 错误提示保持弱化色
      this.$clickHint.style.display = 'none';
    }
  }

  _generatePassword({ length, uppercase, lowercase, numbers, symbols }) {
    const chars = [
      ...(uppercase ? 'ABCDEFGHJKLMNPQRSTUVWXYZ' : ''),
      ...(lowercase ? 'abcdefghjkmnpqrstuvwxyz' : ''),
      ...(numbers ? '23456789' : ''),
      ...(symbols ? '!@#$%^&*()_+-=[]{}|;:,.<>?' : '')
    ].join('');

    if (!chars.length) return '请至少选择一种字符类型';

    const values = crypto.getRandomValues(new Uint32Array(length));
    return Array.from(values, v => chars[v % chars.length]).join('');
  }

  async copyToClipboard() {
    if (!this.$output.textContent ||
      this.$output.textContent === '请点击生成密码按钮' ||
      this.$output.textContent.startsWith('请至少选择一种字符类型')) {
      return;
    }

    await navigator.clipboard.writeText(this.$output.textContent);
    this.$clickHint.style.display = 'none';
    this.$copiedHint.style.display = 'block';
    setTimeout(() => {
      this.$copiedHint.style.display = 'none';
    }, 2000);
  }
}

if (!customElements.get('password-generator')) {
  customElements.define('password-generator', PasswordGenerator);
}