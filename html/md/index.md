# <span class="app-description"></span>

Welcome to the Node.js Web Application Template.  This is a clonable web application template for building a node.js web application with an API and UI. Features include:
- SQLite3 database
- Node.js API
- Node.js WebUI
- Modular architecture

# Getting Started

1. Clone the repository: `git clone https://github.com/jehaverlack/node-web-app.git my-app`
1. Edit` my-app/app/package.json` (Update name, description, copyright, license, homepage, etc)
1. Install dependencies: `cd my-app/app` `npm install`
1. Start the server: `npm start`
1. Open your browser and navigate to http://localhost:8080

## Customization

### Modules

- `conf/modules`
- `app/modules`

### Website

### API

# Directory Structure
```
.Editing the Application
├── app
│   ├── index.js
│   ├── modules
│   │   ├── nwa-lib
│   │   │   ├── index.js
│   │   │   └── package.json
│   │   ├── sqlite3
│   │   │   ├── index.js
│   │   │   └── package.json
│   │   ├── template
│   │   │   ├── index.js
│   │   │   └── package.json
│   │   └── web
│   │       ├── index.js
│   │       └── package.json
│   ├── package.json
│   └── package-lock.json
├── conf
│   ├── config.json
│   ├── modules
│   │   ├── sqlite3.json
│   │   ├── template.json
│   │   └── web.json
│   └── secrets
├── data
│   └── sqlite3
│       └── nwa.db
├── html
│   ├── 404.html
│   ├── banner.html
│   ├── conf
│   │   └── nav.json
│   ├── css
│   │   ├── custom-styles.css
│   │   └── nwa.css
│   ├── img
│   ├── index.html
│   ├── js
│   │   ├── about.js
│   │   ├── api.js
│   │   ├── docs.js
│   │   ├── index.js
│   │   └── weblib.js
│   └── md
│       ├── about.md
│       ├── api.md
│       ├── docs.md -> ../../README.md
│       └── index.md
├── LICENSE.md
├── logs
│   └── node-web-app-2025-10-04.log
├── meta
└── README.md
```
