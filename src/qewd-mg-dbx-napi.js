/*

 ----------------------------------------------------------------------------
 | qewd-mg-dbx-napi: Interface Wrapper to make mg_dbx-napi behave           |
 |                        like cache.node                                   |
 |                                                                          |
 | Copyright (c) 2026 MGateway Ltd,                                         |
 | Redhill, Surrey UK.                                                      |
 | All rights reserved.                                                     |
 |                                                                          |
 | http://www.mgateway.com                                                  |
 | Email: rtweed@mgateway.com                                               |
 |                                                                          |
 |                                                                          |
 | Licensed under the Apache License, Version 2.0 (the "License");          |
 | you may not use this file except in compliance with the License.         |
 | You may obtain a copy of the License at                                  |
 |                                                                          |
 |     http://www.apache.org/licenses/LICENSE-2.0                           |
 |                                                                          |
 | Unless required by applicable law or agreed to in writing, software      |
 | distributed under the License is distributed on an "AS IS" BASIS,        |
 | WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. |
 | See the License for the specific language governing permissions and      |
 |  limitations under the License.                                          |
 ----------------------------------------------------------------------------

  26 February 2026

*/

let mg_dbx = require('mg-dbx-napi/cjs');
var buildNo = '2.1';

function registeredGlobal() {
  let documentStore = this.documentStore;
  let db = documentStore.db;
  let dbx = db.dbx.db;
  let dbx_reg = documentStore.dbx_reg;
  let  mglobal = db.mglobal;
  let container;
  let global = this._node.global;

  if (dbx_reg[global]) {
    container = dbx_reg[global];
    //console.log('*** using cached registered global: ' + global);
  }
  else {
    //console.log('registering new global: ' + JSON.stringify(global)); 
    container = new mglobal(dbx, global);
    dbx_reg[global] = container;
  }
  return container;
}

function leafNodes(node, direction) {

  let docDb = this.documentStore.db;
  let mcursor = docDb.mcursor;
  let db = docDb.server;

  direction = direction || 'forwards';
  if (direction !== 'forwards' && direction !== 'backwards') direction = 'forwards';
  if (node.global) {
    let query;
    let options = {
      multilevel: true,
      getdata: true
    };
    let global = {
      global: node.global
    }
    if (node.subscripts) {
      global.key = [];
      node.subscripts.forEach(function(sub) {
        global.key.push(sub.toString());
      });
    }
    else {
      global.key = [];
    }
    query = new mcursor(db, global, options);

    var result;
    if (direction === 'forwards') {
      result = query.next();
      //console.log('query.next result: ' + JSON.stringify(result, null, 2));
    }
    else {
      result = query.previous();
    }
    if (!result || result.key.length === 0) {
      return {
        global: node.global,
        defined: 0
      }
    }
    else {
      return {
        ok: 1,
        global: node.global,
        subscripts: result.key,
        data: result.data,
        defined: 1,
        dbx_query: query
      }
    }
  }
  else {
    return {
      ok: 0
    };
  }
}

function sequence(direction) {
  let node = this._node;
  let subscripts = node.subscripts;
  let parent_subscripts = [];
  let key = '';
  if (subscripts && subscripts.length > 0) {
    parent_subscripts = subscripts.slice(0, -1);
    key = subscripts[subscripts.length - 1];
  }
  let container = registeredGlobal.call(this);
  let result;
  if (direction === 'previous') {
    result = container.previous(...parent_subscripts, key);
  }
  else {
    result = container.next(...parent_subscripts, key);
  }
  parent_subscripts.push(result);
  return {
    ok: 1,
    global: node.global,
    result: result,
    subscripts: parent_subscripts
  };
}

class qewd_mg_dbx_napi {
  constructor(params) {
    params = params || {};
    if (!params.database) {
      params.database = {};
    }

    this.build = 'qewd-mg-dbx-napi ' + buildNo;
    this.about = 'qewd-mg-dbx=napi: Normalising wrapper for mg-dbx-napi to make it compatible with cache.node and NodeM';
    this.buildNo = buildNo;
    this.dbx = mg_dbx;
    let server = new mg_dbx.server();
    this.dbx.db = server;
    this.server = server;
    this.db = server;
    this.mglobal = mg_dbx.mglobal;
    this.mcursor = mg_dbx.mcursor;
    this.params = params;

    this.version = function() {
      return server.version() + '; ' + params.database.type;
    }

    this.close = server.close;

    this.open = function() {

      let status = 'Invalid database type';
      let open_params;

      if (params.database.type === 'YottaDB') {
        if (params.database.host) {
          open_params = {
            type: 'YottaDB',
            host: params.database.host,
            tcp_port: params.database.tcp_port
          };
        }
        else {
          if (!params.database.env) {
            params.database.env = {};
          }
          let arch = params.database.architecture;
          if (arch === 'x86') {
            arch = 'x86_64'
          }
          if (arch === 'arm') {
            arch = 'armv7l'
          }
          if (arch === 'arm64') {
            arch = 'aarch64'
          }

          let release = params.database.release;
          let usrlib_dir = process.env.ydb_dist;
          if (!usrlib_dir && release) {
            let rp = release.split('.');
            usrlib_dir = '/usr/local/lib/yottadb/' + rp[0] + rp[1];
          }

          let home = process.env.HOME;
          let ydb_path = params.database.path;
          let ydb_dir = process.env.ydb_dir || params.database.env.ydb_dir;
          if (!ydb_dir && home) {
            ydb_dir = home + '/.yottadb';
          }
          if (!ydb_dir) {
            return {error: 'Unable to determine HOME environment variable'};
          }

          let ydb_rel = process.env.ydb_rel || params.database.env.ydb_dir;
          if (!ydb_rel && release && arch) {
            ydb_rel = release + '_' + arch;
          }
          if (!ydb_rel) {
            return {error: 'Unable to determine YottaDB release and/or architecture'};
          }

          if (!ydb_path && home) {
            ydb_path = home + '/.yottadb' + '/' + ydb_rel;
          }

          let ydb_gbldir = process.env.ydb_gbldir || params.database.env.ydb_gbldir;
          if (!ydb_gbldir && ydb_path) {
            ydb_gbldir = ydb_path + '/g/yottadb.gld';
          }
          if (!ydb_gbldir) {
            return {error: 'Unable to determine HOME environment variable'};
          }

          let ydb_routines = process.env.ydb_routines || params.database.env.ydb_routines;
          if (!ydb_routines && ydb_path && usrlib_dir) {
            ydb_routines = ydb_path + '/o*(' + ydb_path + '/r ' + ydb_dir + '/r) ' + usrlib_dir + '/libyottadbutil.so';
          }
          if (!ydb_routines) {
            return {error: 'Unable to determine YottaDB release and/or architecture'};
          }

          let ydb_ci = params.database.env.ydb_ci;
          if (!ydb_ci && usrlib_dir) {
            ydb_ci = usrlib_dir + '/qewd.ci';
          }
          if (!ydb_ci) {
            return {error: 'Unable to determine YottaDB release'};
          }

          let envvars = '';
          envvars = envvars + 'ydb_gbldir=' + ydb_gbldir + '\n';
          envvars = envvars + 'ydb_routines=' + ydb_routines + '\n';
          envvars = envvars + 'ydb_ci=' + ydb_ci + '\n';
          envvars = envvars + "\n";

          open_params = {
            type: 'YottaDB',
            path: ydb_path,
            env_vars: envvars
          };
        }

        if (params.database.multithreaded) {
          open_params.multithreaded = true;
        }

        //console.log('dbx open params: ' + JSON.stringify(open_params, null, 2));

        //console.log('this.dbx: ' );
        //console.log(this.dbx);

        status = this.dbx.db.open(open_params);

      }

      if (params.database.type === 'IRIS' || params.database.type === 'Cache') {

        open_params = {
          type: params.database.type
        }
        let props = ['path', 'username', 'password', 'namespace', 'host', 'tcp_port', 'multithreaded'];
        for (let prop of props) {
          if (params.database[prop]) {
            open_params[prop] = params.database[prop];
          }
        }

        status = this.dbx.db.open(open_params);

        //console.log('dbx open params: ' + JSON.stringify(open_params, null, 2));

      }

      if (status !== '') {
        return {error: status};
      }

      return {
        ok: true,
        status: status
      };

    }
  }

  // Note that this class's methods are invoked from the context of a
  // Document Node object, so "this" refers to the DocumentNode's context

  get() {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      let data = container.get(...subscripts);
      let defined = container.defined(...subscripts);
      return {
        ok: 1,
        global: node.global,
        data: data,
        defined: parseInt(defined),
        subscripts: node.subscripts
      };
    }
    else {
      return {ok: 0};
    }
  }

  set(value) {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      container.set(...subscripts, value);

      return {
        ok: 1,
        global: node.global,
        result: 0,
        subscripts: subscripts
      };
    }
    else {
      return {
        ok: 0,
        global: '',
        result: 0,
        subscripts: node.subscripts
      };
    }
  }

  data() {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      return {
        ok: 1,
        global: node.global,
        defined: parseInt(container.defined(...subscripts)),
        subscripts: node.subscripts || ''
      };
    }
    else {
      return {ok: 0};
    }
  }

  increment(by) {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      if (typeof by === 'undefined') by = 1;
      return {
        ok: 1,
        global: node.global,
        data: container.increment(...subscripts, by),
        subscripts: subscripts
      };
    }
    else {
      return {
        ok: 0
      };
    }
  }

  kill() {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      let data = container.delete(...subscripts);
      return {
        ok: 1,
        global: node.global,
        result: 0,
        subscripts: subscripts
      };
    }
    else {
      return {
        ok: 0,
        global: '',
        result: 0,
        subscripts: node.subscripts || ''
      };
    }
  }

  lock(timeout) {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      if (typeof timeout === 'undefined') {
        timeout = -1;
      }
      return {
        ok: 1,
        global: node.global,
        result: container.lock(...subscripts, parseInt(timeout)),
        subscripts: node.subscripts || ''
      };
    }
    else {
      return {
        ok: 0
      };
    }
  }

  unlock() {
    let node = this._node;
    if (node.global) {
      let container = registeredGlobal.call(this);
      let subscripts = node.subscripts || [];
      var result = container.unlock(...subscripts);
      return {
        ok: 1,
        global: node.global,
        result: 0,
        subscripts: node.subscripts || ''
      };
    }
    else {
      return {
        ok: 0
      };
    }
  }

  next_node(node) {
    return leafNodes.call(this, node, 'forwards');
  }

  previous_node(node) {
    return leafNodes.call(this, node, 'backwards');
  }

  next() {
    return sequence.call(this, 'next');
  }

  order() {
    return sequence.call(this, 'next');
  }

  previous() {
    return sequence.call(this, 'previous');
  }

  global_directory() {
    let results = [];
    let result;
    let query = new this.mcursor(this.server, {global: ''}, {globaldirectory: true});
    while ((result = query.next()) !== null) {
      results.push(result);
    }
    return results;
  }

}

module.exports = qewd_mg_dbx_napi;
