# 🚀 Web-Blocker 

[![License: MIT](https://shields.io)](https://opensource.org)
[![Platform](https://shields.io)](https://chrome.com)

[Provide a concise, 1-2 sentence pitch explaining exactly what your extension does and the primary problem it solves for the user.]

## ✨ Key Features
* 🔹 **[Feature 1]** - [Brief description of what this feature does.]
* 🔹 **[Feature 2]** - [Brief description of what this feature does.]
* 🔹 **[Feature 3]** - [Brief description of what this feature does.]

---

## 📥 How to Install (For Users)

Because this extension is self-hosted to keep it free and open-source, it must be loaded manually via your browser's Developer Mode. Follow these steps to get started:

### 1. Download the Files
1. Scroll to the top of this GitHub repository page.
2. Click the green **Code** button in the top right.
3. Select **Download ZIP** from the dropdown menu.
4. Locate the downloaded file on your computer and **extract (unzip) it** into a dedicated folder.

### 2. Load it into your Browser

#### For Google Chrome, Brave, Opera, or Microsoft Edge:
1. Open your browser and navigate to the extension management page:
   * **Chrome:** `chrome://extensions/`
   * **Edge:** `edge://extensions/`
   * **Brave:** `brave://extensions/`
   * **Opera:** `opera://extensions/`
2. In the top right (or bottom left for Edge), toggle the switch to turn on **Developer Mode**.
3. Click the **Load unpacked** button that appears in the toolbar.
4. Select the extracted folder containing your project files (the folder that directly holds `manifest.json`).

#### For Mozilla Firefox:
1. Open Firefox and type `about:debugging` into the URL address bar.
2. Click on **This Firefox** in the left-hand sidebar menu.
3. Click the **Load Temporary Add-on...** button.
4. Navigate inside your extracted extension folder and select the **`manifest.json`** file.
*(Note: Firefox removes temporary extensions when closed. You must reload it when restarting your browser.)*

⚠️ **Note:** Your browser may show a small startup warning indicating that you are running an unverified extension in Developer Mode. This is normal for self-hosted tools. Click **Cancel** or close the pop-up to continue using it normally.

---

## 🛠️ Automated Testing Setup (For Developers)

This repository supports automated cloud testing on execution platforms like **BrowserStack** using modern testing frameworks.

### Prerequisites
Before running automated test scripts, you must compile the repository folder into a packed `.crx` file:
1. Go to `chrome://extensions/` and enable **Developer Mode**.
2. Click **Pack Extension** and select this project directory.
3. Save the generated `.crx` binary file.

### Running with Selenium (Python Example)
To run automated workflows and inject this extension directly into a remote cloud instance, configure your webdriver initialization payload as follows:

```python
import base64
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

chrome_options = Options()

# Encode your compiled package binary
with open("path/to/your/extension.crx", "rb") as extension_file:
    encoded_string = base64.b64encode(extension_file.read()).decode('utf-8')
chrome_options.add_encoded_extension(encoded_string)

# Configure BrowserStack cloud capabilities
desired_capabilities = {
    'browserName': 'Chrome',
    'browserVersion': 'latest',
    'os': 'Windows',
    'osVersion': '11',
    'browserstack.username': 'YOUR_USERNAME',
    'browserstack.key': 'YOUR_ACCESS_KEY'
}
chrome_options.set_capability('bstack:options', desired_capabilities)

# Initialize driver session
driver = webdriver.Remote(
    command_executor='https://browserstack.com',
    options=chrome_options
)

# Run functional validation scripts
driver.get("https://example.com")
driver.quit()
```

---

## 🔒 Privacy Policy

* **Data Collection:** This extension operates entirely client-side within your browser instance. It does not monitor, collect, log, or transmit any personally identifiable data, browsing histories, or network traffic to external third-party servers.
* **Permissions:** It requests only the baseline structural permissions declared in the `manifest.json` file needed to execute its primary utility functions locally.

## 📄 License
This project is open-source software licensed under the terms of the [MIT License](LICENSE).
