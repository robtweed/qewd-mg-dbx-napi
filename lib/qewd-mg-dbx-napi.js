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

var buildNo = '1.1';

var apis = {
      version: require('./apis/version'),
      open: require('./apis/open'),
      close: require('./apis/close'),
      set: require('./apis/set'),
      get: require('./apis/get'),
      data: require('./apis/data'),
      increment: require('./apis/increment'),
      kill: require('./apis/kill'),
      leafNodes: require('./apis/leafNodes'),
      lock: require('./apis/lock'),
      unlock: require('./apis/unlock'),
      sequence: require('./apis/sequence'),
      global_directory: require('./apis/globalDirectory'),
};

function db(params) {
  let mg_dbx = require('mg-dbx-napi/cjs');
  this.build = 'qewd-mg-dbx-napi ' + buildNo;
  this.dbx = mg_dbx;
  this.dbx.db = new mg_dbx.server();
  this.params = params;
}

var proto = db.prototype;

proto.buildNo = function() {
  return buildNo;
};

proto.about = function() {
  return 'qewd-mg-dbx: Normalising wrapper for mg-dbx-napi to make it compatible with cache.node and NodeM';
};

proto.close = apis.close;
proto.data = apis.data;
proto.get = apis.get;
proto.kill = apis.kill;
proto.open = apis.open;
proto.set = apis.set;
proto.increment = apis.increment;
proto.lock = apis.lock;
proto.unlock = apis.unlock;
proto.version = apis.version;

proto.next_node = function(node) {
  return apis.leafNodes.call(this, node, 'forwards');
};

proto.previous_node = function(node) {
  return apis.leafNodes.call(this, node, 'backwards');
};

proto.next = function(node) {
  return apis.sequence.call(this, 'next');
};

proto.order = function(node) {
  return apis.sequence.call(this, 'next');
};

proto.previous = function(node) {
  return apis.sequence.call(this, 'previous');
};

proto.global_directory = function() {
  return apis.global_directory.call(this);
};

module.exports = db;
