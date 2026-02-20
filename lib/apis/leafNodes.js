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

  20 February 2026

*/

module.exports = function(node, direction) {

  let mcursor = this.documentStore.db.dbx.mcursor;
  let db = this.documentStore.db.dbx.db;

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
};
