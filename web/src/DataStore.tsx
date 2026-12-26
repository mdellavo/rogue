import {sprintf} from 'sprintf-js';
import { decode as msgpackDecode, encode as msgpackEncode } from '@msgpack/msgpack';

const PING_DELAY = 10;
const LOG_LIMIT = 10;


export enum LogType {
  NOTICE = "notice",
  DEBUG = "debug",
  INFO = "info"
};

export enum Action {
  INVENTORY = "inventory",
  EQUIP = "equip",
  USE = "use",
  MOVE = "move",
  ENTER = "enter",
  MELEE = "melee",
  PICKUP = "pickup",
  WAYPOINT = "waypoint",
  PLAYER_INFO = "player_info",
};

export enum ObjectType {
  UNSPECIFIED = "unspecified",
  EQUIPMENT = "equipment",
  ITEM = "item",
  COIN = "coin",
};

export type Tile = [[number, number], string]

export interface TileSet {
  tilesize: number;
  tilemap: Tile[];
}

export interface GameObject {
  name: string;
  id: string;
  key: string;
  object_type: ObjectType;
  x: number;
  y: number;
}

export class Map {
  id: string;
  width: number;
  height: number;
  data: number[][][];
  objects: ObjectManager;
  objectsByDistance: string[];
  x: number;
  y: number;

  constructor(id: string, width: number, height: number) {
    this.id = id;
    this.width = width;
    this.height = height;
    this.data = new Array(height);
    this.objects = {};
    this.objectsByDistance = new Array();
    this.x = -1;
    this.y = -1;
    for (let i = 0; i < height; i++) {
      this.data[i] = new Array(width);
    }
  }

  getTile(x: number, y: number): number[] | undefined {
    if (x < 0 || x >= this.width || y < 0 || y >= this.height) {
      return undefined;
    }
    return this.data[y][x];
  }

  setTile(x: number, y: number, value: number[]) {
    if (x >= 0 && x < this.width && y >= 0 && y < this.height) {
      this.data[y][x] = value;
    }
  }

  addObject(obj: GameObject) {
    this.objects[obj.id] = obj;
  }

  removeObject(id: string) {
    delete this.objects[id];
  }

  getObjectsAt(x: number, y: number): GameObject[] {
    return Object.values(this.objects).filter(obj => obj.x === x && obj.y === y);
  }

  getAllObjects(): GameObject[] {
    return Object.values(this.objects);
  }

  clearObjects() {
    this.objects = {};
  }

  private calculateDistance(x: number, y: number): number {
    return Math.sqrt(Math.pow(x - this.x, 2) + Math.pow(y - this.y, 2));
  }

  updateFromFrame(frame: FrameUpdateMessage) {

    this.x = frame.x;
    this.y = frame.y;

    // Update tile data
    const map_height = frame.frame.length;
    const map_width = frame.frame[0].length;
    const map_min_x = Math.max(frame.x - Math.floor(map_width/2), 0);
    const map_max_x = Math.min(frame.x + Math.floor(map_width/2), map_width);
    const map_min_y = Math.max(frame.y - Math.floor(map_height/2), 0);
    const map_max_y = Math.min(frame.y + Math.floor(map_height/2), map_height);

    for (let y = 0; y < map_height; y++) {
      const row = frame.frame[y];
      for (let x = 0; x < map_width; x++) {
        const tx = map_min_x + x;
        const ty = map_min_y + y;
        if (row[x][1] > 0) {
          this.setTile(tx, ty, row[x][1]);
        }
      }
    }

    // Update objects from frame
    if (frame.objs && Array.isArray(frame.objs)) {
      // Add/update objects from the frame in distance-sorted order
      for (const obj of frame.objs) {
        this.addObject(obj as GameObject);
      }

      this.updateObjects();
    }
  }

  updateObjects() {
    this.objectsByDistance = this.getAllObjects()
                                 .sort((a, b) => {
                                   const distanceA = this.calculateDistance(a.x, a.y);
                                   const distanceB = this.calculateDistance(b.x, b.y);
                                   return distanceA - distanceB;
                                 })
                                 .map(o => o.id);
  }

  getRawData(): number[][][] {
    return this.data;
  }
}

type MapManager = {
  [key: string]: Map;
}

type ObjectManager = {
  [key: string]: GameObject;
}


export interface Manifest {
  server_age: number;
  num_players_online: number;
  tiles_url: string;
  socket_url: string;
  music: string[];
  tileset: TileSet;
}

type ResponseCallbacks = {
  [key: number]: (msg?: any) => void;
}

type EventCallbacks = {
  [key: string]: (msg?: any) => void;
}

type Settings = {
  playMusic: boolean;
  playSounds: boolean;
}

export type LogMessage = {
  type: LogType;
  message: string;
}


export interface PlayerProfile {
  name: string;
}

export interface PlayerStats {
  [stat: string]: any;
}

export interface PlayerAttributes {
  [attribute: string]: any;
}

export interface PlayerInfo {
  name: string;
  stats: PlayerStats;
  attributes: PlayerAttributes;
}

export interface Item {
  id: string;
  name: string;
  equipped: boolean;
  idx: number;
  type: string;
}

export interface DataStoreCallback {
  onError(e: any): void;
  onLoaded(): void;
}

export interface ConnectionListener {
  onConnected(event: any): void;
  onDisconnected(event: any): void;
  onError(event: any): void;
}

export type ResponseCallback = (msg: any) => void;
export type EventCallback = (msg: any) => void;

interface ServerMessage {
  _event: string;
}

export interface FrameUpdateMessage extends ServerMessage {
  id: string;
  frame: any[][][];
  width: number;
  height: number;
  x: number;
  y: number;
  objs: object[];
}

export interface NoticeMessage extends ServerMessage {
  notice: string;
  mood: boolean;
  entered: string;
}

export interface PlayerStatsMessage extends ServerMessage {
  stats: PlayerStats;
}


function decode(data: any) {
  return msgpackDecode(new Uint8Array(data)) as any;
}

function encode(obj: any) {
  return msgpackEncode(obj);
}


export class DataStore {

  static instance: DataStore;

  manifest?: Manifest;
  socket?: WebSocket;
  responseCallbacks: ResponseCallbacks;
  eventCallbacks: EventCallbacks;
  settings: Settings;
  tiles: HTMLImageElement;
  requestId: number = 0;
  frames: number = 0;
  bytes: number = 0;
  scale: number = .5;
  pingIntervalId?: number;
  log: LogMessage[];
  maps: MapManager;
  lastMapId?: string;

  constructor() {
    this.responseCallbacks = {};
    this.eventCallbacks = {};

    this.tiles = new Image();

    this.settings = {
      playMusic: true,
      playSounds: true
    };
    this.maps = {};
    this.log = [];
  }

  get tileset() {
    return this.manifest ? this.manifest.tileset : null;
  }

  loadManifest(manifest_url: string, cb: DataStoreCallback) {
    fetch(manifest_url, {
      method: "GET",
      mode: "cors",
      cache: "no-cache",
    }).then(response => {
      return response.json();
    }).then(manifest => {
      this.manifest = manifest;
      this.loadTiles(cb);
    }).catch(error => {
      cb.onError(error);
    });
  }

  loadTiles(cb: DataStoreCallback) {
    const loaded = () => {
      cb.onLoaded();
    };
    this.tiles.onload = loaded;
    if (this.manifest)
      this.tiles.src = this.manifest.tiles_url;
  }

  get music() {
    return this.manifest ? this.manifest.music : null;
  }

  onPing() {
    const fps = this.frames / PING_DELAY;
    const kb = this.bytes / PING_DELAY / 1024;
    var _this = this;
    this.send({ping: new Date().getTime()}, (pong: {pong: number}) => {
      const time = (new Date().getTime()) - pong.pong;
      const msg = sprintf("fps=%s / kb/s=%.02f / time=%s", fps, kb, time);
      _this.debugLog(msg);
      console.log(msg);
    });
    this.frames = this.bytes = 0;
  }

  connect(view: ConnectionListener, profile: PlayerProfile) {
    if (!this.manifest) {
      return;
    }

    var is_secure = document.location.protocol === 'https:';
    var prefix = is_secure ? "wss:" : "ws:";
    var socket_url = prefix + this.manifest.socket_url;

    this.socket = new WebSocket(socket_url);
    this.socket.binaryType = "arraybuffer";

    this.socket.addEventListener('open', (event: Event) => {
      if (!this.socket) {
        return;
      }

      this.pingIntervalId = window.setInterval(this.onPing.bind(this), PING_DELAY * 1000);
      this.socket.send(encode({"profile": profile}));
      view.onConnected(event);
    });

    this.socket.addEventListener('message', (event: MessageEvent) => {
      const msg = decode(event.data);
      this.bytes += event.data.byteLength;

      if (msg._id && this.responseCallbacks[msg._id]) {
        this.responseCallbacks[msg._id](msg);
        delete this.responseCallbacks[msg._id];
      } else if (msg._event && this.eventCallbacks[msg._event]) {

        if (msg._event === "tiles") {
          this.frames++;
          this.updateMap(msg);
        } else if (msg._event === "notice") {
          this.addLog(LogType.NOTICE, msg.notice);
        }

        this.eventCallbacks[msg._event](msg);
      }
    });

    this.socket.addEventListener('close', (event: Event) => {
      console.log("ws close", event);
      clearInterval(this.pingIntervalId);
      view.onDisconnected(event);
    });

    this.socket.addEventListener('error', (event: Event) => {
      console.log("ws error", event);
      clearInterval(this.pingIntervalId);
      view.onError(event);
    });
  }

  send(obj: any, callback?: ResponseCallback) {
    // console.log(obj);
    if (!this.socket || this.socket.readyState !== 1) {
      return;
    }
    if (callback) {
      this.requestId++;
      obj._id = this.requestId;
      this.responseCallbacks[obj._id] = callback;
    }
    this.socket.send(encode(obj));
  }

  addEventListener(event: string, callback: EventCallback) {
    this.eventCallbacks[event] = callback;
  }

  cancelEventListener(event: string) {
    delete this.eventCallbacks[event];
  }

  save(storage: Storage) {
    storage.setItem("settings", JSON.stringify(this.settings));
  }

  load(storage: Storage) {
    const settings = storage.getItem("settings");
    if (settings)
      this.settings = JSON.parse(settings);
  }

  updateMap(frame: FrameUpdateMessage) {
    if (!(frame.id in this.maps)) {
      this.maps[frame.id] = new Map(frame.id, frame.width, frame.height);
    }
    this.lastMapId = frame.id;
    const map = this.maps[frame.id];
    map.updateFromFrame(frame);
  }

  dumpMap(map: Map) {
    const parts = [];
    const data = map.getRawData();
    for (let y = 0; y < data.length; y++) {
      const row = data[y];
      parts.push(row.join(","));
    }
    console.log(parts.join("\n") + "\n");
  }

  addLog(log_type: LogType, message: string){
    this.log.unshift({type: log_type, message: message});
    while(this.log.length > LOG_LIMIT) {
      this.log.pop();
    }
    if (this.eventCallbacks["_log"]) {
      this.eventCallbacks["_log"]();
    }
  }

  debugLog(msg: string) {
    this.addLog(LogType.DEBUG, msg);
  }

  incrementScale(step: number) {
    this.scale += step;
    if (this.scale < .25)
      this.scale = .25;
    else if (this.scale > 1.5)
      this.scale = 1.5;
  }
}

DataStore.instance = new DataStore();
