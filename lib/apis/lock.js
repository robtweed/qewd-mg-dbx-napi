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

let registeredGlobal = require('./_getRegisteredGlobal');

module.exports = function(timeout) {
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
};
