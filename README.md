# Responsive Website Checker

I was tired of looking for suitable responsiveness checkers online that I developed a browser-based tool for checking a website at phone, tablet, laptop and desktop sizes. The previews are interactive, and each device can be brought to the front and viewed at different zoom levels.

The tool can also download the device lineup as a transparent WebP image, as seen below for the website [My Maths Quest](https://mymathsquest.co.uk/)

![Responsive Website Checker preview](images/example.webp)

## Features

- Preview an HTTPS website at four viewport sizes:
  - Desktop: 1920 x 1080
  - Laptop: 1366 x 768
  - Tablet: 768 x 1024
  - Phone: 390 x 844
- Bring any device preview to the front.
- Remove or restore each device preview. The lineup rearranges when Desktop or Laptop is removed.
- Zoom the layout from 50% to 200%.
- Interact with links and controls inside websites that allow iframe embedding.
- Download the device lineup as `responsive-preview.webp` with a transparent background.
- Enforce HTTPS and reject URLs containing embedded usernames or passwords.

## Run locally

This project is not deployed, so first clone it or download it from GitHub.

### Clone the repository

Make sure [Git](https://git-scm.com/) is installed, then run:

```sh
git clone https://github.com/verytee/responsiveness.git
cd responsiveness
```

Alternatively, select **Code > Download ZIP** on GitHub, extract the archive, and open the extracted `responsiveness` folder.

### Start a local web server

Serve the project from `localhost` rather than opening `index.html` directly from the file system. A secure origin is needed by the browser features used for downloading.

#### VS Code Live Server

1. Open the project folder in VS Code.
2. Install the **Live Server** extension.
3. Right-click `index.html`.
4. Select **Open with Live Server**.
5. Use the local address shown by Live Server.

#### Python

If Python is installed, run this from the project folder:

```sh
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Use the checker

1. Enter an HTTPS URL or a domain name.
2. Select **Preview website**.
3. Select a device control to bring that preview to the front.
4. Use the zoom controls to resize the combined layout.

Domains entered without a protocol automatically use HTTPS.

## Download a transparent WebP

The download feature uses browser tab capture and works in a current version of Chrome or Edge:

1. Load a website preview.
2. Select **Download WebP**.
3. Choose **this tab** in the browser's sharing prompt.
4. Keep the tab visible until the download completes.

The image is processed locally in your browser; the project does not upload it to a server.

## Website embedding limitations

Some websites intentionally block iframe embedding with `X-Frame-Options` or Content Security Policy headers. Those sites cannot be displayed by this or any similar iframe-based checker. Facebook is one example.

If a preview is blocked, the address may still work directly in a normal browser tab. The responsiveness tool cannot bypass a website's embedding restrictions.

## Credits

Created by [Verity Allison](https://verityallison.co.uk/). If this tool is useful, please credit and recommend her.
