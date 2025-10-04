// Dynamically include fragments
async function includeFragment(id, url) {
    const res = await fetch(url);
    const html = await res.text();
    document.getElementById(id).innerHTML = html;
    }
  
//   Load a markdown file into #page
async function loadMarkdown(page) {
    mdPath = `/md/${page}.md`;
    try {
      const response = await fetch(mdPath);
      if (!response.ok) throw new Error(`Failed to load ${mdPath}: ${response.status}`);
      const mdText = await response.text();
      document.getElementById('page').innerHTML = marked.parse(mdText);
      loadPageScript(`${page}`)
    } catch (err) {
      console.error(err);
      document.getElementById('page').innerHTML = `<pre>Error loading Markdown: ${err.message}</pre>`;
    }
  }

  // Dynamically load a JS file
async function loadPageScript(page) {
    jsPath = `/js/${page}.js`;
    try {
      const res = await fetch(jsPath, { method: 'HEAD' });
      if (!res.ok) return;
  
      const script = document.createElement('script');
      script.src = jsPath;
      script.defer = true;
      document.body.appendChild(script);
      console.log(`Loaded script: ${jsPath}`);
    } catch (err) {
      console.warn(`Script not found: ${jsPath}`);
    }
  }

  // Load Nav
function loadNav() {
    fetch('/api/nav')
      .then(res => res.json())
      .then(navItems => {
        const ul = document.createElement('ul');
        ul.className = 'nav nav-tabs';
  
        const urlParams = new URLSearchParams(window.location.search);
        const currentPage = urlParams.get('page') || 'index';
  
         // Filter out disabled items
        const enabledItems = navItems.filter(item => item.enabled !== false); 

        enabledItems.forEach(item => {
          const li = document.createElement('li');
          li.className = 'nav-item';
  
          const a = document.createElement('a');
          a.className = 'nav-link';
          a.href = `index.html?page=${item.page}`;
          a.innerHTML = `<i class="${item.icon} me-2"></i>${item.title}`;
  
          // Apply 'active' class to the current tab
          if (currentPage === item.page) {
            a.classList.add('active');
            a.setAttribute('aria-current', 'page');
          }
  
          // Optional: Support for disabled nav items in nav.json
          if (item.disabled) {
            a.classList.add('disabled');
            a.setAttribute('aria-disabled', 'true');
          }
  
          li.appendChild(a);
          ul.appendChild(li);
        });
  
        const navContainer = document.getElementById('nav');
        if (navContainer) {
          navContainer.innerHTML = ''; // Clear previous content
          navContainer.appendChild(ul);
        }
      })
      .catch(err => {
        console.error("Failed to load nav:", err);
        document.getElementById('nav').innerHTML =
          '<p class="text-danger">Failed to load navigation menu.</p>';
      });
  }
  

// // Load Footer
// function loadFooter() {
//    // Load API Config JSON from /api/config
//    fetch('/api/config')
//      .then(res => res.json())
//      .then(config => {
//       //  document.title = config.package.description;
//       //  document.getElementById('banner-title').textContent = config.package.description;
//      })


//    let html = '';
//    html += '<footer class="bg-light text-center text-muted py-4">' + "\n";
//    // Add GitHub link from config.package.homepage
//    html += '  <a href="" target="_blank" class="text-dark">' + "\n";
//    html += '    <i class="fab fa-github fa-lg me-1"></i>' + "\n";
//    html += '  </a> ' + "<br>\n";
//    // add Copyfight from config.package.copyright
//    html += '  Copyright &copy; ' + new Date().getFullYear() + ' <span class="text-dark">' + config.package.description + '</span>' + "<br>\n";
//    // Add License from config.package.license

//    html += '</footer>' + "\n";

//    document.getElementById('footer').innerHTML = html;
// }
  
// Load Footer
function loadFooter() {
  // Load API Config JSON from /api/config
  fetch('/api/config')
    .then(res => res.json())
    .then(config => {
      let html = '';
      html += '<footer class="bg-light text-center text-muted py-4">\n';

      html += `  <a href="${config.package.homepage}" target="_blank" class="text-dark">\n`;
      html += '    <i class="fas fa-home"></i> ' + config.package.description + '\n';
      html += '  </a><br>\n';
      // Add GitHub link from config.package.homepage
      if (config.package.repository.url) {
        html += `  <a href="${config.package.repository.url}" target="_blank" class="text-dark">\n`;
        html += '    <i class="fab fa-github fa-lg me-1"></i> ' + config.package.repository.url + '\n';
        html += '  </a><br>\n';
      }

      // Add copyright
      html += `Copyright &copy; <span class="text-dark">${config.package.copyright || ''}</span><br>\n`;

      // Add license if present
      if (config.package?.license) {
        html += `License: <a target="_blank" href="${config.package.license_url}">${config.package.license}</a>\n`;
      }

      html += '</footer>\n';
      // document.getElementById('app-description').innerHTML = config.package.description;
      document.getElementById('footer').innerHTML = html;
    })
    .catch(err => {
      console.error('Error loading config:', err);
      document.getElementById('footer').innerHTML = '<footer class="bg-light text-center text-muted py-4">Footer could not be loaded</footer>';
    });
}


// Load on page load
window.addEventListener('DOMContentLoaded', () => {
    includeFragment('banner', '/banner.html');
    // includeFragment('footer', '/footer.html');
    loadNav();
    const urlParams = new URLSearchParams(window.location.search);
    const page = urlParams.get('page') || 'index';
    loadMarkdown(`${page}`);

    loadFooter()

    fetch('/api/config')
      .then(res => res.json())
      .then(config => {
        document.title = config.package.description;

        const descEl = document.querySelector('.app-description');
        if (descEl) {
          descEl.innerHTML = config.package.description;
        }

      })  
});
