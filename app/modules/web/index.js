const module = 'web'; // Module Name
import { load_config, log } from '../nwa-lib/index.js';
const config = load_config();

log(`${module}: Loaded module: ${module}`);

import fs from 'fs';
import path from 'path';
import { parse } from 'csv-parse';
import express from 'express';
const app = express();



// Serve config as JSON
app.get('/api/config', (req, res) => {
    res.json(config);

    let webreqmeta = {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    };

    log(module + ':  WEBAPI: ' + JSON.stringify(webreqmeta))
});

// Serve nav as JSON
app.get('/api/nav', (req, res) => {
    const menuPath = (path.join(config.dirs.html, 'conf', 'nav.json'));
  
    try {
      const menuData = JSON.parse(fs.readFileSync(menuPath, 'utf8'));
      res.json(menuData);
  
      log(module + ':  INFO: GET /api/nav');
    } catch (err) {
      log(`ERROR: GET /api/nav failed: ${err}`);
      res.status(500).json({ error: 'Failed to load nav.json' });
    }
});

// API
app.get ('/api', (req, res) => {
   res.json(gen_api_usage(req));
   
   let webreqmeta = {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent')
    };

    log(module + ':  WEBAPI: ' + JSON.stringify(webreqmeta))
});


  
// Favicon
app.get('/favicon.ico', (req, res) => {
    const faviconPath = path.join(config.dirs.html, 'img', 'favicon.ico');
    if (fs.existsSync(faviconPath)) {
      res.sendFile(faviconPath);
    } else {
      res.status(204).end(); // No Content
    }
  
    log(module + ':  WEBEXP: ' + JSON.stringify({
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    }));
  });
  

// /img
app.use('/img', logStaticRequests('img'), express.static(path.join(config.dirs.html, 'img')));

// /css
app.use('/css', logStaticRequests('css'), express.static(path.join(config.dirs.html, 'css')));

// /js
app.use('/js', logStaticRequests('js'), express.static(path.join(config.dirs.html, 'js')));


// md
app.use('/md', logStaticRequests('md'), express.static(path.join(config.dirs.html, 'md')));

// Serve Bootstrap
app.use('/bootstrap', logStaticRequests('bootstrap'), express.static(path.join(config.dirs.app, 'node_modules', 'bootstrap', 'dist')));

// Serve Font Awesome
app.use('/fontawesome', logStaticRequests('fontawesome'), express.static(path.join(config.dirs.app, 'node_modules', '@fortawesome', 'fontawesome-free')));

// Serve marked for client-side Markdown rendering
app.use('/marked', logStaticRequests('marked'), express.static(path.join(config.dirs.app, 'node_modules', 'marked')));

// Top Level Website
app.use('/', logStaticRequests('html'), express.static(path.join(config.dirs.html)));

// Catch-all for 404 Not Found
app.use((req, res, next) => {
    const webreqmeta = {
      method: req.method,
      url: req.originalUrl,
      ip: req.ip,
      userAgent: req.get('User-Agent')
    };
  
    log(`404 NOT FOUND: ${JSON.stringify(webreqmeta)}`);
  
    if (req.originalUrl.startsWith('/api/')) {
      res.status(404).json({ error: 'Not Found', path: req.originalUrl });
    } else {
      res.status(404).sendFile(path.join(config.dirs.html, '404.html'));
    }
  });
  
for (let ip_addr of config.security.bind_ip_addrs) {
  if (ip_addr === '0.0.0.0') {
    for (const ip of config.host.ips) {
      const server = app.listen(config.modules[module].port, ip, () => {
        log(`INFO: WebUI started at http://${ip}:${config.modules[module].port}`, true);
      });
      server.on('error', (err) => {
        log(`ERROR: WebUI failed to start on ${ip}:${config.modules[module].port}: ${err}`, true);
      });
    }
  } else {
    const server = app.listen(config.modules[module].port, ip_addr, () => {
      log(`${module}: INFO: WebUI running at http://${ip_addr}:${config.modules[module].port}`, true);
    });
    server.on('error', (err) => {
      log(`ERROR: WebUI failed to start on ${ip_addr}:${config.modules[module].port}: ${err}`, true);
    });
  }
}



// ----------- Libraries -------------
  function logStaticRequests(subdir) {
    return (req, res, next) => {
      const webreqmeta = {
        method: req.method,
        url: req.originalUrl,
        ip: req.ip,
        userAgent: req.get('User-Agent'),
        type: subdir
      };
      log(`WEBEXP: ${JSON.stringify(webreqmeta)}`);
      next();
    };
  }



    // API Usage
function gen_api_usage(req) {
  // let base_url = "http://localhost:" + config.web.port;
  const base_url = `${req.protocol}://${req.headers.host}`;
  let usage = {};

  usage['API'] = {}
  usage['API']['DESC']   = "API"
  usage['API']['URL']    = base_url + '/api';

  usage['API']['CONFIG'] = {}
  usage['API']['CONFIG']['DESC'] = "API Config JSON"
  usage['API']['CONFIG']['URL'] = base_url + '/api/config';

  return usage;
}