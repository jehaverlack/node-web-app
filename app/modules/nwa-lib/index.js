import fs from 'fs';
import path from 'path';
import os from 'os';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// console.log("DEBUG: __dirname: " + __dirname);

const config = load_config();

function load_config() {
    let config = {};

    const argv = yargs(hideBin(process.argv))
    .usage('Usage: npm start -- <options>')
    .option('configfile', {
        alias: 'c',
        description: 'Path to config file',
        type: 'string'
    })
    .help()
    .alias('help', 'h')
    .argv;

    // Default Config File
    if (!argv.configfile) {
        argv.configfile = path.join(__dirname, '..', '..', '..', 'conf','config.json');
    }

    // Load Config
    try {
        config = JSON.parse(fs.readFileSync(argv.configfile, 'utf8'));
        config.dirs.base = config.dirs.base + '/..'
    } catch (err) {
        console.error(err);
    }

    // Expand Data Directory
    let search_replace = {}
    search_replace['DIRNAME'] = __dirname
    for (let d in config.dirs) {
        search_replace[d.toUpperCase()] = d
    }

    for (let d in config.dirs) {
        for (let s in search_replace) {
        switch (s) {
            case 'DIRNAME':
            config.dirs[d] = path.join(config.dirs[d].replace(s, __dirname))
            break
            default:
            config.dirs[d] = path.join(config.dirs[d].replace(s, config.dirs[search_replace[s]]))
            break
        }
        }
    }

    // Replace DIRNAMES for metadata objects
    for (let m in config.metadata) {
        for (let s in search_replace) {
            switch (s) {
                case 'DIRNAME':
                config.metadata[m] = path.join(config.metadata[m].replace(s, __dirname))
                break
                default:
                config.metadata[m] = path.join(config.metadata[m].replace(s, config.dirs[search_replace[s]]))
                break
            }
        }
    }

    // Ensure all directories exist
    for (let d in config.dirs) {
        if (!fs.existsSync(config.dirs[d])) {
            fs.mkdirSync(config.dirs[d], { recursive: true });
        }
    }  
        // for (let k in config.dependencies[d]) {
        //     // if k matches case insensitive "dependencies" the remove elemend k.
        //     if (k.match(/[Dd]ependencies/)) {
        //         delete config.dependencies[d][k]
        //     }

        //     if (k.match(/scripts/)) {
        //         delete config.dependencies[d][k]
        //     }
        // }

    // Load Package Info
    config.package = JSON.parse(fs.readFileSync(path.join(config.dirs.app, 'package.json'), 'utf8'));
    config.dependencies = {}

    for (let d in config.package.dependencies) {
        config.dependencies[d] = JSON.parse(fs.readFileSync(path.join(config.dirs.app, 'node_modules', d, 'package.json'), 'utf8'));
    }


    // Get Host IP Addresses
    const networkInterfaces = os.networkInterfaces();
    config.host = {}
    config.host.ips = [];
    for (const interfaceName in networkInterfaces) {
        const addresses = networkInterfaces[interfaceName];
        for (const address of addresses) {
            if (address.family === 'IPv4' && !address.internal) {
                config.host.ips.push(address.address);
            }
        }
    }

    config.host.ips.push('127.0.0.1');


    // Load Module Config
    for (let m in config.modules) {
        try {
            config.modules[m] = JSON.parse(fs.readFileSync(path.join(config.dirs.conf, 'modules', `${m}.json`), 'utf8'));
            config.modules[m].dir = path.join(config.dirs.modules, m);
            config.modules[m].package = JSON.parse(fs.readFileSync(path.join(config.modules[m].dir, 'package.json'), 'utf8'));
            config.modules[m].main = path.join(config.modules[m].dir, config.modules[m].package.main);
            
        } catch (err) {
            console.error(err);
        }

        // for each item, expand dirs with search and replace
        for (let i in config.modules[m]) {
            // console.log("DEBUG: " + i + " " + String(config.modules[m][i]))
            // If item is a path
            if (String(config.modules[m][i]).match(/\//)) {
                // console.log("DEBUG: PATH: "  + i + " " + String(config.modules[m][i]))
                for (let s in search_replace) {
                    switch (s) {
                        case 'DIRNAME':
                            // config.modules[m][i] = String(path.join(config.modules[m][i])).replace(s, __dirname)
                            config.modules[m][i] = path.join(config.modules[m][i]).replace(s, __dirname)
                            break
                        default:
                            // config.modules[m][i] = String(path.join(config.modules[m][i])).replace(s, config.dirs[search_replace[s]])
                            config.modules[m][i] = path.join(config.modules[m][i]).replace(s, config.dirs[search_replace[s]])
                            break
                    }
                }                    
            } else {
                // console.log("DEBUG: NOT PATH: " + i + " " + String(config.modules[m][i]))
            }
        }
    }

    return config;
}


// Logger Function
function log(msg, cnsl=false) {
    const now = new Date();
    const ts_datetime = now.toISOString();                         // "YYYY-MM-DDTHH:MM:SS.sssZ"
    const ts_date = ts_datetime.split('T')[0];                     // "YYYY-MM-DD"
  
    const logFile = path.join(config.dirs.logs, `${config.package.name}-${ts_date}.log`);
  
    try {
      fs.appendFileSync(logFile, `${ts_datetime} : ${msg}\n`, 'utf8');
      if (cnsl) { console.log(msg); }
    } catch (err) {
      console.error(`Logger error: Could not write to ${logFile}`, err);
    }
  }


  export { load_config, log };