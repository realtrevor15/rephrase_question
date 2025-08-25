// The module 'vscode' contains the VS Code extensibility API
// Import the module and reference it with the alias vscode in your code below
import * as vscode from 'vscode';
import * as dotenv from 'dotenv';
import * as path from 'path';

// This method is called when your extension is activated
// Your extension is activated the very first time the command is executed
export function activate(context: vscode.ExtensionContext) {

	const envPath = path.join(__dirname, '..', '.env');
	dotenv.config({ path: envPath });

	const litellm_token = process.env.LITELLM__TOKEN;

	// Use the console to output diagnostic information (console.log) and errors (console.error)
	// This line of code will only be executed once when your extension is activated
	console.log('Congratulations, your extension "rephrase-question" is now active!');

	// The command has been defined in the package.json file
	// Now provide the implementation of the command with registerCommand
	// The commandId parameter must match the command field in package.json
	const disposable = vscode.commands.registerCommand('rephrase-question.rephrase', () => {
		// The code you place here will be executed every time your command is executed

		const panel = vscode.window.createWebviewPanel(
			"rephrase question",
			"Rephrase Question",
			vscode.ViewColumn.One,
			{ "enableScripts": true }
		);

		panel.webview.html = getWebviewContent();

		panel.webview.onDidReceiveMessage(async (message) => {
			if (message.command === 'rephrase') {
				console.log('Received rephrase request: ', message.text);
				const userPrompt = `${message.text}\nPlease response in Vietnamese`;

				let responseText = '';

				try {
					const response = await fetch('http://localhost:9510/v1/chat/completions', {
						method: 'POST',
						headers: {
							'Content-Type': 'application/json',
							'Authorization': `Bearer ${litellm_token}`
						},
						body: JSON.stringify({
							model: 'gpt-4o-mini',
							messages: [
								{
									role: 'system',
									content: 'You are helpful assistant, your task is rephrase question from user to more clearly!'
								},
								{
									role: 'user',
									content: userPrompt
								},
							],
						}),
					});

					if (!response.ok) {
						throw new Error(`API call failed with status: ${response.status}`);
					}

					const data = await response.json();

					responseText = data.choices[0].message.content;

					console.log('LLM Response: ', responseText);

					panel.webview.postMessage({
						command: 'rephraseResult',
						text: responseText
					});

				} catch (error) {
					console.error('Error calling LiteLLM API:', error);
					// (Tùy chọn) Gửi thông báo lỗi về cho webview
					panel.webview.postMessage({
						command: 'rephraseError',
						text: 'Error when resolve query'
					});
				}

			}
		})

		// Display a message box to the user
		vscode.window.showInformationMessage('Hello World from rephrase_question!');
	});

	context.subscriptions.push(disposable);
}
function getWebviewContent() {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <meta http-equiv="Content-Security-Policy" content="
    default-src 'none';
    style-src 'unsafe-inline';
    script-src 'unsafe-inline';
  ">
  <title>Rephrase Text</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: var(--vscode-font-family, 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif);
      background: linear-gradient(135deg, 
        var(--vscode-editor-background, #1e1e1e) 0%, 
        var(--vscode-sideBar-background, #252526) 100%);
      color: var(--vscode-foreground, #cccccc);
      padding: 0;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    .container {
      max-width: 900px;
      margin: 0 auto;
      padding: 40px 20px;
      flex: 1;
    }

    .header {
      text-align: center;
      margin-bottom: 40px;
    }

    .header h1 {
      font-size: 2.5rem;
      font-weight: 700;
      background: linear-gradient(135deg, 
        var(--vscode-textLink-foreground, #4fc3f7) 0%, 
        var(--vscode-textPreformat-foreground, #9c27b0) 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      margin-bottom: 10px;
      letter-spacing: -0.5px;
    }

    .header p {
      font-size: 1.1rem;
      color: var(--vscode-descriptionForeground, #999999);
      line-height: 1.6;
    }

    .input-section {
      background: var(--vscode-input-background, #3c3c3c);
      border-radius: 16px;
      padding: 30px;
      margin-bottom: 30px;
      border: 1px solid var(--vscode-input-border, #464647);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
      transition: all 0.3s ease;
    }

    .input-section:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 40px rgba(0, 0, 0, 0.4);
    }

    .input-label {
      font-size: 1.1rem;
      font-weight: 600;
      color: var(--vscode-editor-foreground, #d4d4d4);
      margin-bottom: 15px;
      display: block;
    }

    textarea {
      width: 100%;
      min-height: 180px;
      padding: 20px;
      border: 2px solid var(--vscode-input-border, #464647);
      background: var(--vscode-editor-background, #1e1e1e);
      color: var(--vscode-input-foreground, #cccccc);
      border-radius: 12px;
      font-size: 1rem;
      font-family: var(--vscode-editor-font-family, 'Cascadia Code', monospace);
      line-height: 1.6;
      resize: vertical;
      transition: all 0.3s ease;
      outline: none;
    }

    textarea:focus {
      border-color: var(--vscode-focusBorder, #007acc);
      box-shadow: 0 0 0 3px rgba(0, 122, 204, 0.2);
    }

    textarea::placeholder {
      color: var(--vscode-input-placeholderForeground, #717171);
      font-style: italic;
    }

    .button-container {
      text-align: center;
      margin: 30px 0;
    }

    .rephrase-btn {
      background: linear-gradient(135deg, 
        var(--vscode-button-background, #0e639c) 0%, 
        var(--vscode-textLink-foreground, #4fc3f7) 100%);
      color: var(--vscode-button-foreground, #ffffff);
      padding: 16px 40px;
      border: none;
      border-radius: 50px;
      cursor: pointer;
      font-size: 1.1rem;
      font-weight: 600;
      letter-spacing: 0.5px;
      transition: all 0.3s ease;
      box-shadow: 0 4px 20px rgba(14, 99, 156, 0.3);
      position: relative;
      overflow: hidden;
    }

    .rephrase-btn::before {
      content: '';
      position: absolute;
      top: 0;
      left: -100%;
      width: 100%;
      height: 100%;
      background: linear-gradient(90deg, 
        transparent, 
        rgba(255, 255, 255, 0.2), 
        transparent);
      transition: left 0.5s;
    }

    .rephrase-btn:hover::before {
      left: 100%;
    }

    .rephrase-btn:hover {
      transform: translateY(-2px);
      box-shadow: 0 8px 30px rgba(14, 99, 156, 0.4);
    }

    .rephrase-btn:active {
      transform: translateY(0);
      box-shadow: 0 4px 20px rgba(14, 99, 156, 0.3);
    }

    .rephrase-btn:disabled {
      opacity: 0.6;
      cursor: not-allowed;
      transform: none;
    }

    .result-section {
      background: var(--vscode-textBlockQuote-background, #2a2a2a);
      border-radius: 16px;
      padding: 30px;
      border-left: 6px solid var(--vscode-textBlockQuote-border, #007acc);
      box-shadow: 0 8px 32px rgba(0, 0, 0, 0.2);
      min-height: 120px;
      position: relative;
      overflow: hidden;
    }

    .result-section::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      height: 2px;
      background: linear-gradient(90deg, 
        var(--vscode-textLink-foreground, #4fc3f7), 
        var(--vscode-textPreformat-foreground, #9c27b0));
    }

    .result-label {
      font-size: 1.2rem;
      font-weight: 600;
      color: var(--vscode-editor-foreground, #d4d4d4);
      margin-bottom: 20px;
      display: flex;
      align-items: center;
    }

    .result-label::before {
      content: '✨';
      margin-right: 10px;
      font-size: 1.3rem;
    }

    #result {
      font-size: 1rem;
      line-height: 1.7;
      white-space: pre-wrap;
      color: var(--vscode-foreground, #cccccc);
      font-family: var(--vscode-editor-font-family, 'Cascadia Code', monospace);
    }

    .loading {
      display: inline-flex;
      align-items: center;
      color: var(--vscode-textLink-foreground, #4fc3f7);
      font-style: italic;
    }

    .loading::after {
      content: '';
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: var(--vscode-textLink-foreground, #4fc3f7);
      margin-left: 10px;
      animation: pulse 1.5s infinite;
    }

    @keyframes pulse {
      0%, 100% { transform: scale(1); opacity: 1; }
      50% { transform: scale(1.5); opacity: 0.7; }
    }

    .error {
      color: var(--vscode-errorForeground, #f48771) !important;
      background: rgba(244, 135, 113, 0.1);
      padding: 15px;
      border-radius: 8px;
      border-left: 4px solid var(--vscode-errorForeground, #f48771);
    }

    .success {
      animation: fadeIn 0.5s ease-in;
    }

    @keyframes fadeIn {
      from { opacity: 0; transform: translateY(10px); }
      to { opacity: 1; transform: translateY(0); }
    }

    .footer {
      text-align: center;
      padding: 20px;
      color: var(--vscode-descriptionForeground, #999999);
      font-size: 0.9rem;
      border-top: 1px solid var(--vscode-widget-border, #464647);
      margin-top: 40px;
    }

    /* Responsive design */
    @media (max-width: 768px) {
      .container {
        padding: 20px 15px;
      }
      
      .header h1 {
        font-size: 2rem;
      }
      
      .input-section, .result-section {
        padding: 20px;
      }
      
      textarea {
        min-height: 140px;
        padding: 15px;
      }
      
      .rephrase-btn {
        padding: 14px 30px;
        font-size: 1rem;
      }
    }
  </style>
</head>
<body>
  <div class="container">
    <header class="header">
      <h1>Text Rephraser</h1>
      <p>Transform your text with AI-powered rephrasing for better clarity and style</p>
    </header>

    <section class="input-section">
      <label class="input-label" for="text-input">Enter your text below:</label>
      <textarea 
        id="text-input" 
        placeholder="Paste or type your text here to rephrase it..."
        spellcheck="true"
      ></textarea>
    </section>

    <div class="button-container">
      <button class="rephrase-btn" id="rephrase-btn">
        <span>🔄 Rephrase Text</span>
      </button>
    </div>

    <section class="result-section">
      <div class="result-label">Result:</div>
      <div id="result">Your rephrased text will appear here...</div>
    </section>
  </div>

  <footer class="footer">
    <p>Powered by AI • Made with ❤️ for better writing</p>
  </footer>

  <script>
    // Get VS Code API for extension communication
    const vscode = acquireVsCodeApi();
    const rephraseBtn = document.getElementById('rephrase-btn');
    const textInput = document.getElementById('text-input');
    const resultDiv = document.getElementById('result');

    // Handle button click event
    rephraseBtn.addEventListener('click', () => {
      const text = textInput.value.trim();
      
      if (!text) {
        showResult('Please enter some text to rephrase.', 'error');
        return;
      }

      // Show loading state
      showResult('Processing your text...', 'loading');
      rephraseBtn.disabled = true;
      rephraseBtn.innerHTML = '<span>⏳ Processing...</span>';

      // Send message to extension
      vscode.postMessage({
        command: 'rephrase',
        text: text
      });
    });

    // Handle keyboard shortcuts
    textInput.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        rephraseBtn.click();
      }
    });

    // Listen for messages from extension
    window.addEventListener('message', event => {
      const message = event.data;
      
      switch (message.command) {
        case 'rephraseResult':
          showResult(message.text, 'success');
          break;
        case 'rephraseError':
          showResult(message.text || 'An error occurred while processing your text.', 'error');
          break;
      }
      
      // Reset button state
      rephraseBtn.disabled = false;
      rephraseBtn.innerHTML = '<span>🔄 Rephrase Text</span>';
    });

    // Helper function to display results with different styles
    function showResult(text, type = 'normal') {
      resultDiv.className = '';
      resultDiv.textContent = text;
      
      switch (type) {
        case 'loading':
          resultDiv.classList.add('loading');
          break;
        case 'error':
          resultDiv.classList.add('error');
          break;
        case 'success':
          resultDiv.classList.add('success');
          break;
      }
    }

    // Auto-resize textarea
    textInput.addEventListener('input', function() {
      this.style.height = 'auto';
      this.style.height = Math.max(180, this.scrollHeight) + 'px';
    });

    // Focus on text input when page loads
    window.addEventListener('load', () => {
      textInput.focus();
    });
  </script>
</body>
</html>`;
}

// This method is called when your extension is deactivated
export function deactivate() {}
