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

module.exports = function(params) {

  let  mglobal = this.documentStore.db.dbx.mglobal;
  let container;
  let documentStore = this.documentStore;

  let dbx = documentStore.db.dbx.db;
  let dbx_reg = documentStore.dbx_reg;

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
};
